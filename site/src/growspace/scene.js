import * as THREE from "three";

function makeEnv(renderer) {
  const s = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(40, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec3 p;void main(){vec3 d=normalize(p);float y=d.y;vec3 top=vec3(.16,.19,.24);vec3 hor=vec3(.08,.10,.13);vec3 bot=vec3(.03,.035,.045);vec3 c=y>0.?mix(hor,top,smoothstep(0.,.9,y)):mix(hor,bot,smoothstep(0.,.5,-y));gl_FragColor=vec4(c,1.);}",
    }),
  );
  s.add(dome);
  const panel = (w, h, x, y, z, col) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(24, 10, 0, 18, 6, [1.8, 1.85, 2.0]);
  panel(12, 18, -18, 8, 10, [0.45, 0.95, 1.35]);
  panel(12, 18, 18, 6, -8, [0.35, 1.25, 1.15]);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.02, 0.1, 80);
  pm.dispose();
  return rt.texture;
}

function makeWallDisplayTex() {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 320;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#080C12"; ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = "rgba(46,139,255,0.12)"; ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = "#26D0B5"; ctx.beginPath(); ctx.arc(26, 23, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#F5F7FA"; ctx.font = "700 16px Inter, sans-serif"; ctx.fillText("LOCAL ON-SITE NODE", 44, 29);
  ctx.fillStyle = "#26D0B5"; ctx.font = "600 12px ui-monospace, monospace"; ctx.fillText("OFFLINE READY", 386, 28);
  const rows = [
    ["AIR TEMP", "72.4°F", "#2E8BFF"],
    ["HUMIDITY", "62% RH", "#26D0B5"],
    ["RESERVOIR", "pH 6.02", "#26D0B5"],
    ["CO₂", "850 ppm", "#2E8BFF"],
  ];
  rows.forEach((r, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 20 + col * 242, y = 66 + row * 108;
    ctx.fillStyle = "#111722"; ctx.beginPath(); ctx.roundRect(x, y, 228, 92, 12); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = r[2]; ctx.fillRect(x + 14, y + 14, 24, 3);
    ctx.fillStyle = "#8C98AC"; ctx.font = "600 11px ui-monospace, monospace"; ctx.fillText(r[0], x + 14, y + 34);
    ctx.fillStyle = "#F5F7FA"; ctx.font = "700 32px Inter, sans-serif"; ctx.fillText(r[1], x + 14, y + 74);
  });
  ctx.fillStyle = "rgba(38,208,181,0.16)"; ctx.beginPath(); ctx.roundRect(20, 284, 472, 24, 6); ctx.fill();
  ctx.fillStyle = "#7BE9D6"; ctx.font = "600 11px ui-monospace, monospace";
  ctx.fillText("LOCAL LOOP ACTIVE  ·  SENSORS -> NODE -> LIGHTS / PUMP / FANS", 42, 300);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function makeFloorGridTex() {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#0F131A"; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "rgba(255,255,255,0.045)"; ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export class GrowSpaceScene {
  constructor(canvas, opts = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
    this.r.setClearColor(0x000000, 0);
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.15;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.environment = makeEnv(this.r);
    this.cam = new THREE.PerspectiveCamera(28, 1, 0.2, 100);

    // Lighting rig
    this.amb = new THREE.AmbientLight(0xc8d8f0, 0.45); this.scene.add(this.amb);
    this.key = new THREE.DirectionalLight(0xfff8f0, 1.5);
    this.key.position.set(6, 10, 7); this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.near = 2; this.key.shadow.camera.far = 26;
    const d = 6; this.key.shadow.camera.left = -d; this.key.shadow.camera.right = d; this.key.shadow.camera.top = d; this.key.shadow.camera.bottom = -d;
    this.key.shadow.bias = -0.0005;
    this.scene.add(this.key);
    this.rimBlue = new THREE.DirectionalLight(0x2e8bff, 0.75); this.rimBlue.position.set(-8, 5, -5); this.scene.add(this.rimBlue);
    this.rimTeal = new THREE.DirectionalLight(0x26d0b5, 0.55); this.rimTeal.position.set(6, 3, -7); this.scene.add(this.rimTeal);
    this.growLight1 = new THREE.PointLight(0xfff2dc, 2.2, 8, 1.6); this.growLight1.position.set(-1.05, 2.55, 0.15); this.scene.add(this.growLight1);
    this.growLight2 = new THREE.PointLight(0xfff2dc, 2.2, 8, 1.6); this.growLight2.position.set(1.15, 2.55, 0.15); this.scene.add(this.growLight2);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    // State
    this.az = 34; this.el = 20; this.zoom = 1; this.frameShift = 0;
    this.mode = "all"; // all | local | water | climate | night
    this.t = 0;
    this.mVals = { light: 1, water: 1, air: 1, data: 1, night: 0 };
    this.mTarget = { light: 1, water: 1, air: 1, data: 1, night: 0 };

    this.disposables = [];
    this.fans = [];
    this.ledBarMats = [];
    this.lightCones = [];
    this.waterPulses = [];
    this.airPulses = [];
    this.dataPulses = [];
    this.sensorHalos = [];
    this.airTubeMats = [];
    this.dataTubeMats = [];
    this.waterTubeMats = [];

    this.buildRoom();
    this.buildRacks();
    this.buildReservoirAndWater();
    this.buildAirflowAndDucts();
    this.buildLocalDataLoop();
    this.setMode("all");
  }

  track(x) { this.disposables.push(x); return x; }

  buildRoom() {
    const floorTex = this.track(makeFloorGridTex());
    const floorMat = this.track(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.25 }));
    const slabMat = this.track(new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.45, metalness: 0.55 }));
    const wallMat = this.track(new THREE.MeshStandardMaterial({ color: 0x141922, roughness: 0.72, metalness: 0.2 }));
    const trimMat = this.track(new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.35, metalness: 0.8 }));

    // Raised architectural floor slab (7.6 x 5.0)
    const floor = new THREE.Mesh(this.track(new THREE.BoxGeometry(7.6, 0.18, 5.0)), [slabMat, slabMat, floorMat, slabMat, slabMat, slabMat]);
    floor.position.set(0, -0.09, 0); floor.receiveShadow = true; this.root.add(floor);

    // Rear architectural cutaway wall & left wall (open front + right for clear 3/4 view)
    const backWall = new THREE.Mesh(this.track(new THREE.BoxGeometry(7.6, 3.15, 0.12)), wallMat);
    backWall.position.set(0, 1.575, -2.44); backWall.receiveShadow = true; this.root.add(backWall);

    const leftWall = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.12, 3.15, 5.0)), wallMat);
    leftWall.position.set(-3.74, 1.575, 0); leftWall.receiveShadow = true; this.root.add(leftWall);

    // Architectural brushed aluminum mullions & top cap
    [-3.7, -1.8, 0.1, 2.0, 3.74].forEach((x) => {
      const post = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.06, 3.18, 0.08)), trimMat);
      post.position.set(x, 1.59, -2.37); this.root.add(post);
    });
    const topRailB = new THREE.Mesh(this.track(new THREE.BoxGeometry(7.66, 0.07, 0.16)), trimMat);
    topRailB.position.set(0, 3.16, -2.44); this.root.add(topRailB);
    const topRailL = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.16, 0.07, 5.06)), trimMat);
    topRailL.position.set(-3.74, 3.16, 0); this.root.add(topRailL);

    // Subtle glowing LOCAL ON-SITE PERIMETER frame around the floor edge (illustrates data stays inside facility)
    this.perimMat = this.track(new THREE.MeshBasicMaterial({ color: 0x26d0b5, transparent: true, opacity: 0.42 }));
    const addBar = (w, h, d, x, y, z) => { const m = new THREE.Mesh(this.track(new THREE.BoxGeometry(w, h, d)), this.perimMat); m.position.set(x, y, z); this.root.add(m); };
    addBar(7.64, 0.024, 0.028, 0, 0.015, 2.49);
    addBar(7.64, 0.024, 0.028, 0, 0.015, -2.49);
    addBar(0.028, 0.024, 5.0, 3.81, 0.015, 0);
    addBar(0.028, 0.024, 5.0, -3.81, 0.015, 0);
    // Front-right corner vertical perimeter accent post (ghosted boundary line)
    this.cornerMat = this.track(new THREE.MeshBasicMaterial({ color: 0x2e8bff, transparent: true, opacity: 0.18 }));
    const cPost = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.018, 3.15, 0.018)), this.cornerMat);
    cPost.position.set(3.8, 1.575, 2.49); this.root.add(cPost);

    // Generic understated wall-mounted Local On-Site Display on left wall (NOT an invented proprietary enclosure)
    const dispGroup = new THREE.Group();
    dispGroup.position.set(-3.65, 1.65, 0.55);
    dispGroup.rotation.y = Math.PI / 2;
    const bezel = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.18, 0.76, 0.04)), this.track(new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.3, metalness: 0.8 })));
    dispGroup.add(bezel);
    const screenTex = this.track(makeWallDisplayTex());
    const screen = new THREE.Mesh(this.track(new THREE.PlaneGeometry(1.1, 0.68)), this.track(new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })));
    screen.position.z = 0.023; dispGroup.add(screen);
    // Subtle glowing local-network halo behind wall screen
    this.nodeGlowMat = this.track(new THREE.MeshBasicMaterial({ color: 0x26d0b5, transparent: true, opacity: 0.25 }));
    const glowPlane = new THREE.Mesh(this.track(new THREE.PlaneGeometry(1.36, 0.94)), this.nodeGlowMat);
    glowPlane.position.z = -0.01; dispGroup.add(glowPlane);
    this.root.add(dispGroup);
  }

  buildRacks() {
    const aluMat = this.track(new THREE.MeshStandardMaterial({ color: 0x8c97a8, roughness: 0.32, metalness: 0.86 }));
    const darkAlu = this.track(new THREE.MeshStandardMaterial({ color: 0x28303e, roughness: 0.38, metalness: 0.75 }));
    const channelMat = this.track(new THREE.MeshStandardMaterial({ color: 0xd4dce6, roughness: 0.35, metalness: 0.18 }));
    const leafDark = this.track(new THREE.MeshStandardMaterial({ color: 0x1f6e49, roughness: 0.58, metalness: 0.05 }));
    const leafBright = this.track(new THREE.MeshStandardMaterial({ color: 0x2f9b64, roughness: 0.52, metalness: 0.05 }));
    const berryMat = this.track(new THREE.MeshStandardMaterial({ color: 0xd93848, roughness: 0.35, metalness: 0.08 }));

    const leafGeo = this.track(new THREE.IcosahedronGeometry(0.115, 1));
    const leafGeoSm = this.track(new THREE.IcosahedronGeometry(0.085, 1));
    const berryGeo = this.track(new THREE.SphereGeometry(0.028, 8, 8));

    const rackCentersX = [-1.25, 0.95];
    const tierY = [0.78, 1.82];
    const rackLen = 3.2; // along Z from -1.45 to +1.75
    const zCenter = 0.15;

    rackCentersX.forEach((rx, rIdx) => {
      const g = new THREE.Group(); g.position.set(rx, 0, zCenter); this.root.add(g);
      // 4 vertical aluminum corner uprights
      [-0.68, 0.68].forEach((ux) => {
        [-rackLen / 2, rackLen / 2].forEach((uz) => {
          const post = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.055, 2.78, 0.055)), aluMat);
          post.position.set(ux, 1.39, uz); post.castShadow = true; g.add(post);
        });
      });

      // Top gantry crossbars
      [-0.68, 0.68].forEach((ux) => {
        const rail = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.05, 0.05, rackLen + 0.06)), darkAlu);
        rail.position.set(ux, 2.75, 0); g.add(rail);
      });
      [-rackLen / 2, 0, rackLen / 2].forEach((uz) => {
        const bar = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.42, 0.05, 0.05)), darkAlu);
        bar.position.set(0, 2.75, uz); g.add(bar);
      });

      // Two hydroponic tiers per rack
      tierY.forEach((ty, tIdx) => {
        // Tier frame beams
        [-0.68, 0.68].forEach((ux) => {
          const beam = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.045, 0.06, rackLen)), darkAlu);
          beam.position.set(ux, ty - 0.06, 0); g.add(beam);
        });
        [-rackLen / 2, 0, rackLen / 2].forEach((uz) => {
          const cross = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.38, 0.045, 0.045)), darkAlu);
          cross.position.set(0, ty - 0.06, uz); g.add(cross);
        });

        // 3 NFT Hydroponic Channels per tier
        [-0.42, 0, 0.42].forEach((cx, cIdx) => {
          const chan = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.24, 0.09, rackLen - 0.14)), channelMat);
          chan.position.set(cx, ty, 0); chan.castShadow = true; chan.receiveShadow = true; g.add(chan);

          // Subtle luminous water strip on top seam of NFT channel
          const stripMat = this.track(new THREE.MeshBasicMaterial({ color: 0x26d0b5, transparent: true, opacity: 0.45 }));
          this.waterTubeMats.push(stripMat);
          const strip = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.04, 0.012, rackLen - 0.22)), stripMat);
          strip.position.set(cx, ty + 0.046, 0); g.add(strip);

          // 7 sculptural strawberry/hydroponic plant clusters along each NFT channel
          for (let p = 0; p < 7; p++) {
            const pz = -rackLen / 2 + 0.34 + p * 0.42;
            const seed = (rIdx * 37 + tIdx * 19 + cIdx * 11 + p * 7) % 13;
            const plant = new THREE.Group();
            plant.position.set(cx, ty + 0.06, pz);
            // Sculptural layered foliage cluster (3 organic lobes)
            const m1 = new THREE.Mesh(leafGeo, leafDark);
            m1.scale.set(1.15, 0.68, 1.1); m1.position.set(0, 0.06, 0); m1.rotation.y = seed * 0.7; plant.add(m1);
            const m2 = new THREE.Mesh(leafGeoSm, leafBright);
            m2.scale.set(1.05, 0.75, 1.0); m2.position.set(0.045, 0.11, -0.02); m2.rotation.y = seed * 1.1; plant.add(m2);
            const m3 = new THREE.Mesh(leafGeoSm, leafBright);
            m3.scale.set(0.95, 0.7, 1.05); m3.position.set(-0.045, 0.10, 0.03); m3.rotation.y = seed * 0.4; plant.add(m3);
            // Subtle strawberry fruit accent on alternating plants
            if ((p + cIdx + rIdx) % 2 === 0) {
              const b = new THREE.Mesh(berryGeo, berryMat);
              b.position.set(0.085, 0.06, 0.045); plant.add(b);
            }
            g.add(plant);
          }
        });

        // Overhead LED Grow Light Bars above this tier
        const lightY = ty + 0.84;
        [-0.36, 0.36].forEach((lx) => {
          const housing = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.11, 0.04, rackLen - 0.16)), darkAlu);
          housing.position.set(lx, lightY, 0); g.add(housing);
          const emitMat = this.track(new THREE.MeshBasicMaterial({ color: 0xfff3de, toneMapped: false }));
          this.ledBarMats.push(emitMat);
          const emit = new THREE.Mesh(this.track(new THREE.PlaneGeometry(0.075, rackLen - 0.24)), emitMat);
          emit.rotation.x = Math.PI / 2; emit.position.set(lx, lightY - 0.022, 0); g.add(emit);
        });

        // Subtle volumetric light wash cone under the LED bars
        const coneMat = this.track(new THREE.MeshBasicMaterial({ color: 0xfff0d4, transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        this.lightCones.push(coneMat);
        const cone = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.45, 0.72, 0.68, 4, 1, true)), coneMat);
        cone.rotation.y = Math.PI / 4; cone.scale.set(1.0, 1, 2.15);
        cone.position.set(0, lightY - 0.36, 0); g.add(cone);
      });
    });
  }

  buildReservoirAndWater() {
    // Translucent dark-glass Nutrient Reservoir Tank on right side (x = 2.75, z = 0.25)
    const tankX = 2.75, tankZ = 0.25;
    const glassMat = this.track(new THREE.MeshPhysicalMaterial({ color: 0x8eb8d8, roughness: 0.12, metalness: 0.1, transmission: 0.65, transparent: true, opacity: 0.36 }));
    const frameMat = this.track(new THREE.MeshStandardMaterial({ color: 0x2a3342, roughness: 0.35, metalness: 0.85 }));
    const tank = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.15, 0.92, 1.55)), glassMat);
    tank.position.set(tankX, 0.46, tankZ); this.root.add(tank);

    // Tank corner frame + top lid rim
    const base = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.22, 0.08, 1.62)), frameMat);
    base.position.set(tankX, 0.04, tankZ); this.root.add(base);
    const rim = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.22, 0.05, 1.62)), frameMat);
    rim.position.set(tankX, 0.93, tankZ); this.root.add(rim);

    // Glowing teal nutrient solution volume inside tank
    this.liquidMat = this.track(new THREE.MeshStandardMaterial({ color: 0x18a898, emissive: 0x14786e, emissiveIntensity: 0.75, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.82 }));
    this.liquidMesh = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.07, 0.62, 1.47)), this.liquidMat);
    this.liquidMesh.position.set(tankX, 0.38, tankZ); this.root.add(this.liquidMesh);

    // Inline circulation pump block beside tank
    const pump = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 18)), frameMat);
    pump.rotation.z = Math.PI / 2; pump.position.set(2.05, 0.2, -0.35); this.root.add(pump);

    // Nutrient supply & return pipe curves + animated luminous flow pulses
    const pipeMat = this.track(new THREE.MeshStandardMaterial({ color: 0x26d0b5, emissive: 0x116b62, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.4, transparent: true, opacity: 0.68 }));
    this.waterTubeMats.push(pipeMat);

    const waterCurves = [
      // Tank -> Rack B Tier 1 -> along channel -> return
      new THREE.CatmullRomCurve3([new THREE.Vector3(2.2, 0.22, -0.35), new THREE.Vector3(1.55, 0.22, -1.35), new THREE.Vector3(0.95, 0.82, -1.35), new THREE.Vector3(0.95, 0.82, 1.65), new THREE.Vector3(1.85, 0.32, 1.65), new THREE.Vector3(2.2, 0.32, 0.75)]),
      // Tank -> Rack B Tier 2
      new THREE.CatmullRomCurve3([new THREE.Vector3(2.2, 0.22, -0.35), new THREE.Vector3(1.55, 0.22, -1.45), new THREE.Vector3(1.37, 1.86, -1.45), new THREE.Vector3(1.37, 1.86, 1.65), new THREE.Vector3(1.85, 0.32, 1.65), new THREE.Vector3(2.2, 0.32, 0.75)]),
      // Tank -> Rack A Tier 1
      new THREE.CatmullRomCurve3([new THREE.Vector3(2.2, 0.22, -0.35), new THREE.Vector3(0.1, 0.14, -1.65), new THREE.Vector3(-1.25, 0.82, -1.4), new THREE.Vector3(-1.25, 0.82, 1.65), new THREE.Vector3(0.1, 0.16, 1.85), new THREE.Vector3(2.2, 0.32, 0.85)]),
      // Tank -> Rack A Tier 2
      new THREE.CatmullRomCurve3([new THREE.Vector3(2.2, 0.22, -0.35), new THREE.Vector3(0.1, 0.14, -1.72), new THREE.Vector3(-0.83, 1.86, -1.45), new THREE.Vector3(-0.83, 1.86, 1.65), new THREE.Vector3(0.1, 0.16, 1.92), new THREE.Vector3(2.2, 0.32, 0.85)]),
    ];

    const pulseGeo = this.track(new THREE.SphereGeometry(0.042, 10, 10));
    this.waterPulseMat = this.track(new THREE.MeshBasicMaterial({ color: 0x62ffe7, toneMapped: false }));

    waterCurves.forEach((curve, idx) => {
      const tube = new THREE.Mesh(this.track(new THREE.TubeGeometry(curve, 52, 0.018, 8, false)), pipeMat);
      this.root.add(tube);
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(pulseGeo, this.waterPulseMat);
        this.root.add(m);
        this.waterPulses.push({ mesh: m, curve, offset: (k / 4 + idx * 0.13) % 1, speed: 0.17 });
      }
    });
  }

  buildAirflowAndDucts() {
    // Brushed aluminum overhead exhaust duct along upper rear wall
    const ductMat = this.track(new THREE.MeshStandardMaterial({ color: 0x5c687a, roughness: 0.35, metalness: 0.85 }));
    const duct = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.18, 0.18, 6.8, 20)), ductMat);
    duct.rotation.z = Math.PI / 2; duct.position.set(0.1, 2.86, -2.05); this.root.add(duct);

    // Two overhead circulation fans mounted along rear gantry
    const ringMat = this.track(new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.4, metalness: 0.8 }));
    const bladeMat = this.track(new THREE.MeshStandardMaterial({ color: 0x8da4c4, roughness: 0.35, metalness: 0.7 }));
    [-1.25, 0.95].forEach((fx) => {
      const fg = new THREE.Group(); fg.position.set(fx, 2.42, -1.95);
      const housing = new THREE.Mesh(this.track(new THREE.TorusGeometry(0.22, 0.028, 10, 24)), ringMat);
      fg.add(housing);
      const rotor = new THREE.Group();
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.36, 0.06, 0.015)), bladeMat);
        blade.rotation.z = (b * Math.PI) / 4; rotor.add(blade);
      }
      fg.add(rotor); this.fans.push(rotor); this.root.add(fg);
    });

    // Graceful curved airflow streamlines rising from canopy toward exhaust duct
    const airMat = this.track(new THREE.MeshBasicMaterial({ color: 0x88c8ff, transparent: true, opacity: 0.24 }));
    this.airTubeMats.push(airMat);
    const airCurves = [
      new THREE.CatmullRomCurve3([new THREE.Vector3(-1.8, 1.1, 1.6), new THREE.Vector3(-1.25, 1.45, 0.3), new THREE.Vector3(-1.25, 2.35, -1.0), new THREE.Vector3(-1.1, 2.84, -2.0)]),
      new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3, 1.15, 1.7), new THREE.Vector3(0.1, 1.65, 0.2), new THREE.Vector3(0.3, 2.4, -1.1), new THREE.Vector3(0.4, 2.84, -2.0)]),
      new THREE.CatmullRomCurve3([new THREE.Vector3(1.5, 1.1, 1.5), new THREE.Vector3(1.15, 1.5, 0.1), new THREE.Vector3(0.95, 2.38, -1.1), new THREE.Vector3(1.15, 2.84, -2.0)]),
    ];
    const airGeo = this.track(new THREE.SphereGeometry(0.032, 8, 8));
    this.airPulseMat = this.track(new THREE.MeshBasicMaterial({ color: 0xb8e0ff, toneMapped: false }));
    airCurves.forEach((curve, idx) => {
      const tube = new THREE.Mesh(this.track(new THREE.TubeGeometry(curve, 40, 0.011, 6, false)), airMat);
      this.root.add(tube);
      for (let k = 0; k < 3; k++) {
        const m = new THREE.Mesh(airGeo, this.airPulseMat);
        this.root.add(m);
        this.airPulses.push({ mesh: m, curve, offset: (k / 3 + idx * 0.21) % 1, speed: 0.22 });
      }
    });
  }

  buildLocalDataLoop() {
    // 4 Environmental Sensor Nodes inside the grow space + Local Data Arcs -> Wall-Mounted Local Node -> Control Commands back to actuators
    const localNodePos = new THREE.Vector3(-3.55, 1.65, 0.55);
    const sensors = [
      { pos: new THREE.Vector3(-1.25, 2.15, 0.65), col: 0x2e8bff }, // Temp / RH Canopy
      { pos: new THREE.Vector3(2.75, 1.02, 0.25), col: 0x26d0b5 },  // pH / EC Reservoir Probe
      { pos: new THREE.Vector3(0.95, 2.68, -0.45), col: 0x2e8bff }, // CO₂
      { pos: new THREE.Vector3(2.05, 0.45, -0.35), col: 0x26d0b5 }, // Pump & Relay Telemetry
    ];

    const dotGeo = this.track(new THREE.SphereGeometry(0.06, 12, 12));
    const haloGeo = this.track(new THREE.RingGeometry(0.09, 0.125, 24));
    const dataArcMat = this.track(new THREE.MeshBasicMaterial({ color: 0x3da0ff, transparent: true, opacity: 0.34 }));
    const cmdArcMat = this.track(new THREE.MeshBasicMaterial({ color: 0x26d0b5, transparent: true, opacity: 0.34 }));
    this.dataTubeMats.push(dataArcMat, cmdArcMat);

    const pktGeo = this.track(new THREE.SphereGeometry(0.044, 10, 10));
    this.dataPktMat = this.track(new THREE.MeshBasicMaterial({ color: 0x6ec0ff, toneMapped: false }));
    this.cmdPktMat = this.track(new THREE.MeshBasicMaterial({ color: 0x5fffe2, toneMapped: false }));

    sensors.forEach((sn, idx) => {
      const dot = new THREE.Mesh(dotGeo, this.track(new THREE.MeshBasicMaterial({ color: sn.col, toneMapped: false })));
      dot.position.copy(sn.pos); this.root.add(dot);
      const haloMat = this.track(new THREE.MeshBasicMaterial({ color: sn.col, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(sn.pos); this.root.add(halo);
      this.sensorHalos.push({ mesh: halo, mat: haloMat, phase: idx * 1.4 });

      // Curved telemetry arc: Sensor -> Wall-Mounted Local Node
      const mid = sn.pos.clone().lerp(localNodePos, 0.5);
      mid.y += 0.55 + (idx % 2) * 0.25;
      const curve = new THREE.CatmullRomCurve3([sn.pos, mid, localNodePos]);
      const tube = new THREE.Mesh(this.track(new THREE.TubeGeometry(curve, 32, 0.011, 6, false)), dataArcMat);
      this.root.add(tube);
      for (let k = 0; k < 2; k++) {
        const m = new THREE.Mesh(pktGeo, this.dataPktMat);
        this.root.add(m);
        this.dataPulses.push({ mesh: m, curve, offset: (k * 0.5 + idx * 0.19) % 1, speed: 0.28, kind: "in" });
      }
    });

    // Return control command arcs: Local Node -> Overhead Lights & Fans (closing the on-site loop!)
    const targets = [new THREE.Vector3(-1.25, 2.75, -0.4), new THREE.Vector3(0.95, 2.42, -1.95)];
    targets.forEach((tgt, idx) => {
      const mid = localNodePos.clone().lerp(tgt, 0.5);
      mid.y += 0.42;
      const curve = new THREE.CatmullRomCurve3([localNodePos, mid, tgt]);
      const tube = new THREE.Mesh(this.track(new THREE.TubeGeometry(curve, 32, 0.011, 6, false)), cmdArcMat);
      this.root.add(tube);
      for (let k = 0; k < 2; k++) {
        const m = new THREE.Mesh(pktGeo, this.cmdPktMat);
        this.root.add(m);
        this.dataPulses.push({ mesh: m, curve, offset: (k * 0.5 + idx * 0.31) % 1, speed: 0.26, kind: "out" });
      }
    });
  }

  setMode(mode) {
    this.mode = mode;
    const presets = {
      all:     { light: 1.0, water: 1.0, air: 0.85, data: 0.9, night: 0.0 },
      local:   { light: 0.16, water: 0.18, air: 0.16, data: 1.95, night: 0.68 },
      water:   { light: 0.2, water: 1.9, air: 0.12, data: 0.22, night: 0.58 },
      climate: { light: 0.25, water: 0.15, air: 1.9, data: 0.25, night: 0.48 },
      night:   { light: 0.08, water: 0.7, air: 0.65, data: 0.9, night: 1.0 },
    };
    this.mTarget = { ...(presets[mode] || presets.all) };
  }

  setSize(w, h, pr = 1) {
    this.r.setPixelRatio(pr); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.w = w; this.h = h;
    this.frameShift = this.cam.aspect >= 1.05 ? -2.35 : 0;
  }

  update(dt, reduced = false) {
    if (!reduced) this.t += dt;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5.5);
    for (const key of Object.keys(this.mVals)) {
      this.mVals[key] += (this.mTarget[key] - this.mVals[key]) * k;
    }
    const v = this.mVals;

    // Lighting & Day/Night cycle
    const pulse = 1 + Math.sin(this.t * 1.6) * 0.05;
    this.key.intensity = 1.5 * (1 - v.night * 0.78);
    this.amb.intensity = 0.45 * (1 - v.night * 0.55);
    this.growLight1.intensity = 2.2 * v.light * pulse;
    this.growLight2.intensity = 2.2 * v.light * pulse;
    const barCol = new THREE.Color().setRGB(1.0 * v.light + 0.14 * v.night, 0.94 * v.light + 0.28 * v.night, 0.85 * v.light + 0.48 * v.night);
    for (const m of this.ledBarMats) m.color.copy(barCol);
    for (const m of this.lightCones) m.opacity = 0.075 * v.light;

    // Water & pH animations
    this.liquidMat.emissiveIntensity = 0.55 + 0.55 * v.water + Math.sin(this.t * 2.2) * 0.08;
    this.liquidMesh.position.y = 0.38 + Math.sin(this.t * 1.8) * 0.008;
    for (const m of this.waterTubeMats) m.opacity = Math.min(0.95, 0.55 * v.water);
    this.waterPulseMat.opacity = Math.min(1, v.water);
    for (const p of this.waterPulses) {
      const u = (p.offset + this.t * p.speed) % 1;
      p.curve.getPointAt(u, p.mesh.position);
      const s = (0.7 + 0.45 * v.water) * (0.85 + 0.15 * Math.sin(this.t * 6 + p.offset * 10));
      p.mesh.scale.setScalar(v.water < 0.18 ? 0.001 : s);
    }

    // Airflow & fans
    for (const rotor of this.fans) rotor.rotation.z -= dt * (4.5 + 4.0 * v.air);
    for (const m of this.airTubeMats) m.opacity = Math.min(0.68, 0.24 * v.air);
    for (const p of this.airPulses) {
      const u = (p.offset + this.t * p.speed) % 1;
      p.curve.getPointAt(u, p.mesh.position);
      p.mesh.scale.setScalar(v.air < 0.18 ? 0.001 : 0.75 + 0.4 * v.air);
    }

    // Local On-Site Data Loop & Facility Perimeter
    this.perimMat.opacity = Math.min(0.95, 0.34 + 0.42 * v.data);
    this.cornerMat.opacity = Math.min(0.6, 0.15 + 0.25 * v.data);
    this.nodeGlowMat.opacity = Math.min(0.75, 0.2 + 0.35 * v.data);
    for (const m of this.dataTubeMats) m.opacity = Math.min(0.88, 0.3 * v.data);
    for (const p of this.dataPulses) {
      const u = (p.offset + this.t * p.speed) % 1;
      p.curve.getPointAt(u, p.mesh.position);
      p.mesh.scale.setScalar(v.data < 0.2 ? 0.001 : 0.72 + 0.42 * v.data);
    }

    // Sensor pulsing halos (billboard toward camera)
    for (const h of this.sensorHalos) {
      h.mesh.lookAt(this.cam.position);
      const wave = (Math.sin(this.t * 3.0 + h.phase) + 1) * 0.5;
      h.mesh.scale.setScalar(0.85 + wave * 0.45);
      h.mat.opacity = (0.35 + wave * 0.55) * Math.max(0.35, Math.min(1, v.data));
    }
  }

  render() {
    const A = (this.az * Math.PI) / 180, B = (this.el * Math.PI) / 180;
    const baseDist = this.cam.aspect < 1 ? 17.8 : this.cam.aspect >= 1.05 ? 14.8 : 13.0;
    const dist = baseDist / this.zoom;
    const target = new THREE.Vector3(this.frameShift || 0, 1.08, 0.05);
    this.cam.position.set(
      target.x + dist * Math.cos(B) * Math.sin(A),
      target.y + dist * Math.sin(B),
      target.z + dist * Math.cos(B) * Math.cos(A),
    );
    this.cam.lookAt(target);
    this.r.render(this.scene, this.cam);
  }

  dispose() {
    for (const d of this.disposables) d.dispose?.();
    this.scene.environment?.dispose();
    this.r.dispose();
    this.r.forceContextLoss();
  }
}