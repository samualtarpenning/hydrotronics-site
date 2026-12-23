const DEVICES = [
  { label: "Lights", y: 92 },
  { label: "Pumps", y: 146 },
  { label: "Fans", y: 200 },
  { label: "Exhaust", y: 254 },
  { label: "Vision camera", y: 308 },
  { label: "Environmental sensors", y: 362 },
];

function DeviceIcon({ i }: { i: number }) {
  const p = [
    "M0-7a5 5 0 0 1 3 9v2h-6v-2a5 5 0 0 1 3-9z", // lights
    "M-6-4h9l3 4-3 4h-9z", // pumps
    "M0 0c0-6 5-7 7-4s-1 5-7 4zm0 0c0 6-5 7-7 4s1-5 7-4z", // fans
    "M-6-5h12M-6 0h12M-6 5h8", // exhaust
    "M-7-4h9v8h-9zM2-1l5-3v8l-5-3z", // vision
    "M0-7c3 4 5 6 5 8a5 5 0 0 1-10 0c0-2 2-4 5-8z", // sensors
  ][i];
  return <path d={p} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />;
}

export function Architecture() {
  return (
    <section className="arch section" id="architecture" aria-labelledby="arch-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Architecture</p>
          <h2 className="section__title" id="arch-title">
            Local-first by design.
          </h2>
          <p className="section__lede">
            Control stays inside the facility. The grow space talks to an on-premise edge controller over a private
            local network, and the command desktop connects on site or through encrypted remote access.
          </p>
        </div>

        <div className="arch__diagram" data-reveal>
          <svg viewBox="0 0 1200 470" role="img" aria-labelledby="arch-svg-title arch-svg-desc" className="arch__svg">
            <title id="arch-svg-title">Hydrotronics system architecture</title>
            <desc id="arch-svg-desc">
              Multi-zone grow space devices connect to an on-premise edge controller on a private local network, which
              serves the command desktop and encrypted remote access.
            </desc>
            <defs>
              <linearGradient id="archFlow" x1="0" x2="1">
                <stop offset="0" stopColor="#2E8BFF" />
                <stop offset="1" stopColor="#26D0B5" />
              </linearGradient>
              <radialGradient id="archGlow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#2E8BFF" stopOpacity="0.22" />
                <stop offset="1" stopColor="#2E8BFF" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Zone 1: grow space */}
            <rect x="24" y="28" width="330" height="414" rx="18" className="arch__zone" />
            <text x="48" y="62" className="arch__zonelabel">MULTI-ZONE GROW SPACE</text>
            {DEVICES.map((d, i) => (
              <g key={d.label} className="arch__device" transform={`translate(48 ${d.y - 20})`}>
                <rect width="282" height="40" rx="10" />
                <g transform="translate(24 20)" className="arch__icon">
                  <DeviceIcon i={i} />
                </g>
                <text x="46" y="25">{d.label}</text>
                <circle cx="264" cy="20" r="3.5" className="arch__led" />
              </g>
            ))}

            {/* connectors zone -> edge */}
            {DEVICES.map((d, i) => {
              const path = `M330 ${d.y} C 392 ${d.y}, 392 235, 452 235`;
              return (
                <g key={d.label}>
                  <path d={path} className="arch__wire" />
                  <circle r="3.2" className="arch__packet" style={{ offsetPath: `path('${path}')`, animationDelay: `${i * 0.55}s` }} />
                </g>
              );
            })}

            {/* Zone 2: edge */}
            <circle cx="600" cy="235" r="190" fill="url(#archGlow)" />
            <rect x="452" y="118" width="296" height="234" rx="18" className="arch__zone arch__zone--core" />
            <text x="476" y="152" className="arch__zonelabel">ON-PREMISE EDGE</text>
            <g className="arch__core">
              <rect x="476" y="170" width="248" height="62" rx="12" />
              <text x="494" y="196" className="arch__coretitle">Edge controller</text>
              <text x="494" y="216" className="arch__coresub">Schedules · safety · history</text>
              <rect x="476" y="246" width="248" height="62" rx="12" />
              <text x="494" y="272" className="arch__coretitle">Private local network</text>
              <text x="494" y="292" className="arch__coresub">Kiosk &amp; local devices</text>
            </g>
            <text x="600" y="336" textAnchor="middle" className="arch__note">Runs without internet</text>

            {/* edge -> desktop / remote */}
            {["M748 235 C 800 235, 800 160, 852 160", "M748 235 C 800 235, 800 320, 852 320"].map((path, i) => (
              <g key={path}>
                <path d={path} className="arch__wire" />
                <circle r="3.2" className="arch__packet arch__packet--teal" style={{ offsetPath: `path('${path}')`, animationDelay: `${i * 1.1}s` }} />
              </g>
            ))}

            {/* Zone 3 */}
            <rect x="852" y="28" width="324" height="414" rx="18" className="arch__zone" />
            <text x="876" y="62" className="arch__zonelabel">COMMAND &amp; ACCESS</text>
            <g className="arch__panel">
              <rect x="876" y="92" width="276" height="136" rx="12" />
              <text x="898" y="124" className="arch__coretitle">Command desktop</text>
              <text x="898" y="148" className="arch__coresub">Scheduling · reports · updates</text>
              <g transform="translate(898 166)">
                {[0, 1, 2, 3].map((k) => (
                  <rect key={k} x={k * 58} y={0} width={48} height={38} rx={6} className="arch__mini" />
                ))}
              </g>
            </g>
            <g className="arch__panel">
              <rect x="876" y="252" width="276" height="136" rx="12" />
              <text x="898" y="284" className="arch__coretitle">Encrypted remote access</text>
              <text x="898" y="308" className="arch__coresub">Secure tunnel to the desktop</text>
              <g transform="translate(898 326)" className="arch__lock">
                <rect x="0" y="12" width="26" height="20" rx="4" />
                <path d="M6 12V7a7 7 0 0 1 14 0v5" />
                <text x="40" y="28" className="arch__coresub">TLS encrypted</text>
              </g>
            </g>
          </svg>

          {/* Mobile stacked version */}
          <ol className="arch__stack" aria-hidden="true">
            <li>
              <span className="mono">01</span>
              <strong>Multi-zone grow space</strong>
              <p>Lights, pumps, fans, exhaust, vision camera, environmental sensors</p>
            </li>
            <li>
              <span className="mono">02</span>
              <strong>On-premise edge controller</strong>
              <p>Private local network for the kiosk and local devices. Runs without internet.</p>
            </li>
            <li>
              <span className="mono">03</span>
              <strong>Command desktop &amp; encrypted remote access</strong>
              <p>Scheduling, reports and updates from the office or away from the facility.</p>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
