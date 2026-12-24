# Hydrotronics site deploy pipeline

This guide connects GitHub Actions to the origin nginx host over SSH through Cloudflare Tunnel. Replace every placeholder before you run a command. Do not paste real tunnel IDs, account IDs, private keys, service-token secrets, or LAN addresses into the repository.

## 1. Prepare the origin

On the Debian, Ubuntu, or Raspberry Pi OS host that already runs the API on port `8080`:

```bash
git clone https://github.com/samualtarpenning/hydrotronics-site.git
cd hydrotronics-site
sudo DEPLOY_USER=<deploy-user> bash deploy/install-nginx.sh
```

`install-nginx.sh` installs nginx if needed, creates `/var/www/hydrotronics` (plus backup/staging directories) owned by `<deploy-user>:www-data`, enables `deploy/nginx-hydrotronics.conf`, validates with `nginx -t`, and reloads nginx. It does not change the API service on port `8080`. Re-run the same command after nginx config changes, including the `.vtt` `text/vtt` location. `deploy/remote-release.sh` fails the smoke test if `/video/system-explainer.vtt` is not served as `text/vtt`.

Confirm local hosting:

```bash
curl -sI -H "Host: hydrotronicspro.com" http://127.0.0.1/ | head
```

## 2. Create a dedicated deploy SSH key

On a trusted admin machine, not in CI logs:

```bash
ssh-keygen -t ed25519 -f ./hydrotronics-deploy -C "hydrotronics-site-deploy" -N ""
```

Install the **public** key on the origin for `<deploy-user>`:

```bash
sudo -u <deploy-user> mkdir -p ~/.ssh
sudo -u <deploy-user> chmod 700 ~/.ssh
# append hydrotronics-deploy.pub to ~<deploy-user>/.ssh/authorized_keys
sudo -u <deploy-user> chmod 600 ~/.ssh/authorized_keys
```

Keep `hydrotronics-deploy` (the private key) off the server and out of git. You will store it as the GitHub secret `SSH_PRIVATE_KEY`.

Optional: record the origin host keys after the tunnel hostname works:

```bash
ssh-keyscan -H ssh.hydrotronicspro.com
```

Store that output as `SSH_KNOWN_HOSTS` if you want `StrictHostKeyChecking=yes`.

## 3. Publish SSH and the website through Cloudflare Tunnel

Use the existing tunnel (`<tunnel-id>`). Add these public hostnames, either in the Zero Trust dashboard (**Networking → Tunnels → Routes**) or with the example in `deploy/cloudflared-ingress.example.yml`:

| Hostname | Service |
|---|---|
| `api.hydrotronicspro.com` | `http://127.0.0.1:8080` |
| `hydrotronicspro.com` | `http://127.0.0.1:80` |
| `www.hydrotronicspro.com` | `http://127.0.0.1:80` |
| `ssh.hydrotronicspro.com` | `ssh://127.0.0.1:22` |
| catch-all | `http_status:404` |

Create proxied DNS CNAMEs for those hostnames pointing at `<tunnel-id>.cfargotunnel.com`.

Do not add an origin HTTP→HTTPS redirect on port 80. Cloudflare terminates visitor TLS.

## 4. Protect SSH with Cloudflare Access

1. In Zero Trust, create a **Self-hosted** Access application for `ssh.hydrotronicspro.com`.
2. Create a **service token**. Copy the Client ID and Client Secret when they are shown.
3. Add a **Service Auth** policy on the SSH application that includes that service token.
4. Keep a separate identity policy if humans also SSH through the same hostname.

Unattended GitHub deploys authenticate with the service token. Interactive `cloudflared access ssh --hostname ssh.hydrotronicspro.com` still works for people after a browser login.

Verified client flags from `cloudflared access ssh --help`:

- `--hostname` (`-T`) — Access application hostname
- `--service-token-id` (`--id`) — or env `TUNNEL_SERVICE_TOKEN_ID`
- `--service-token-secret` (`--secret`) — or env `TUNNEL_SERVICE_TOKEN_SECRET`

The workflow uses:

```sshconfig
ProxyCommand cloudflared access ssh --hostname %h
```

and maps the GitHub service-token secrets onto `TUNNEL_SERVICE_TOKEN_ID` and `TUNNEL_SERVICE_TOKEN_SECRET`.

## 5. Set GitHub Actions secrets

Repository → **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `SSH_HOST` | `ssh.hydrotronicspro.com` |
| `SSH_USER` | `<deploy-user>` |
| `SSH_PRIVATE_KEY` | contents of the Ed25519 private key, including the BEGIN/END lines |
| `CF_ACCESS_CLIENT_ID` | service token Client ID |
| `CF_ACCESS_CLIENT_SECRET` | service token Client Secret |
| `SSH_KNOWN_HOSTS` | optional `ssh-keyscan` output |

Until `SSH_HOST`, `SSH_USER`, and `SSH_PRIVATE_KEY` exist, `.github/workflows/deploy.yml` still builds and runs `scripts/check-site.sh`, writes a notice to the job summary, and skips the SSH upload.

## 6. First deploy

Push to `main` or run **Deploy** from the Actions tab (`workflow_dispatch`). The workflow:

1. Builds `site/` and runs `scripts/check-site.sh`
2. Installs `cloudflared` from the official GitHub `.deb`
3. Uploads `site/dist` and runs `deploy/remote-release.sh` as `<deploy-user>`
4. Smoke-tests local nginx (`/`, `index.html` cache, hashed `/assets/*.js`, video `Range` → `206`)
5. Checks `https://hydrotronicspro.com/` without failing the job if the public hostname is not live yet

Rollback without sudo: as `<deploy-user>`, `rsync -a --delete /var/www/hydrotronics-backup/ /var/www/hydrotronics/`.
