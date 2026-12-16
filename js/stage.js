import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Character } from './characters.js';

// El estudio es UN solo escenario permanente. Todo ocurre acá; solo se mueve la cámara.
const CYAN = 0x2ad4ff, BLUE = 0x1d5cff, MAGENTA = 0xff2d6f;

export const SHOTS = {
  // composición principal: concursante a la izquierda, presentador a la derecha
  main:    { p: [0, 1.55, 4.7], l: [0, 0.55, 0],  fov: 40 },
  two:     { p: [0, 1.45, 3.9], l: [0, 0.6, 0],  fov: 38 },        // acercamiento en preguntas difíciles
  push:    { p: [0, 1.4, 3.3],  l: [0, 0.66, 0],  fov: 36 },
  contes:  { p: [-1.05, 1.35, 3.1], l: [-1.05, 0.82, 0], fov: 38 },
  host:    { p: [1.05, 1.35, 3.1],  l: [1.05, 0.82, 0],  fov: 38 },
  wide:    { p: [0, 2.9, 9.6],  l: [0, 1.1, 0],   fov: 52 },
  menu:    { p: [0, 3.0, 10.5], l: [0, 3.6, 0],   fov: 55 },
};
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x02040e);
    this.scene.fog = new THREE.FogExp2(0x030a22, 0.032);
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 120);
    this.clock = new THREE.Clock();
    this.cam = { p: new THREE.Vector3(), l: new THREE.Vector3(), fov: 40, yaw: null }; // estado actual
    this.shotFrom = null; this.shotTo = null; this.shotT = 1; this.shotDur = 1;
    this.drift = 1; this.shake = 0; this.cinematic = false; this.cineT = 0;
    this.crowdMode = 'idle'; this.crowdUntil = 0; this.flash = 0;
    this.confetti = null;
    this.t = 0;

    this._lights(); this._floor(); this._set(); this._crowd(); this._rig();

    this.contestant = new Character('contestant');
    this.contestant.root.position.set(-1.28, 0, 0); this.contestant.root.rotation.y = 0.62;
    this.host = new Character('host');
    this.host.root.position.set(1.28, 0, 0); this.host.root.rotation.y = -0.62;
    this.scene.add(this.contestant.root, this.host.root);
    this.screenPoint = new THREE.Vector3();

    // postprocesado (bloom) con respaldo si falla
    try {
      this.composer = new EffectComposer(r);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.7, 0.82);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    } catch (e) { this.composer = null; }
    this.resize(); window.addEventListener('resize', () => this.resize());
    this.setShot('menu', 0); this.snapShot();
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    // en pantallas muy anchas o estrechas, ajustamos el fov para mantener ambos protagonistas en cuadro
    this.aspectFix = Math.min(1, (w / h) / 1.6);
    this.camera.updateProjectionMatrix();
    if (this.composer) { this.composer.setSize(w, h); this.composer.setPixelRatio(this.renderer.getPixelRatio()); }
  }

  // ---------- luces ----------
  _lights() {
    const s = this.scene;
    s.add(new THREE.HemisphereLight(0x5b8dff, 0x050a22, 0.9));
    this.key = new THREE.SpotLight(0xdfeaff, 90, 22, 0.55, 0.6, 1.6);
    this.key.position.set(0, 7.2, 5.6); this.key.target.position.set(0, 1, 0); this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024); this.key.shadow.bias = -0.0004;
    s.add(this.key, this.key.target);
    this.rimL = new THREE.SpotLight(CYAN, 120, 20, 0.7, 0.7, 1.5); this.rimL.position.set(-5.5, 4.5, -3.5); this.rimL.target.position.set(-1.2, 1, 0);
    this.rimR = new THREE.SpotLight(BLUE, 160, 20, 0.7, 0.7, 1.5); this.rimR.position.set(5.5, 4.5, -3.5); this.rimR.target.position.set(1.2, 1, 0);
    this.fillM = new THREE.PointLight(MAGENTA, 6, 9, 1.6); this.fillM.position.set(0, 1.0, 4.2);
    s.add(this.rimL, this.rimL.target, this.rimR, this.rimR.target, this.fillM);
    this.beams = [];
  }

  // ---------- piso circular con logo ----------
  _floor() {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    g.fillStyle = '#04102b'; g.fillRect(0, 0, 1024, 1024);
    g.translate(512, 512);
    for (let i = 1; i <= 7; i++) { g.strokeStyle = `rgba(42,212,255,${0.08 + i * 0.025})`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, i * 68, 0, 7); g.stroke(); }
    for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.strokeStyle = 'rgba(42,140,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(150, 0); g.lineTo(490, 0); g.stroke(); g.restore(); }
    const gr = g.createRadialGradient(0, 0, 10, 0, 0, 160); gr.addColorStop(0, 'rgba(40,120,255,.95)'); gr.addColorStop(1, 'rgba(10,30,90,.0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.fill();
    g.strokeStyle = '#2ad4ff'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke();
    g.font = '900 78px Impact, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = '#2ad4ff'; g.shadowBlur = 24;
    g.fillText('UG', 0, -8); g.font = '700 24px Arial'; g.fillText('ARGENTINA', 0, 52);
    // texto en anillo
    g.shadowBlur = 8; g.font = '800 30px Arial'; const txt = '¿CUÁNTO SABÉS DEL UNDERGROUND ARGENTINO?  ·  ';
    for (let i = 0; i < txt.length * 1; i++) { const a = (i / txt.length) * Math.PI * 2 - Math.PI / 2; g.save(); g.rotate(a + Math.PI / 2); g.fillStyle = 'rgba(160,220,255,.9)'; g.fillText(txt[i], 0, -212); g.restore(); }
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.25, 96), [
      new THREE.MeshStandardMaterial({ color: 0x07163a, roughness: 0.3, metalness: 0.7 }),
      new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x07163a, roughness: 0.5 })]);
    floor.position.y = -0.125; floor.receiveShadow = true; this.scene.add(floor);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.05, 8, 128), new THREE.MeshBasicMaterial({ color: CYAN }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.01; this.scene.add(ring);
    // suelo exterior
    const out = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x030818, roughness: 0.6 }));
    out.rotation.x = -Math.PI / 2; out.position.y = -0.26; out.receiveShadow = true; this.scene.add(out);
  }

  // ---------- decorado: pantalla LED, truss de luces, gradas ----------
  _set() {
    const s = this.scene;
    // pantalla LED curva detrás de los personajes con el logo del programa
    this.ledCanvas = document.createElement('canvas'); this.ledCanvas.width = 2048; this.ledCanvas.height = 640;
    this.ledTex = new THREE.CanvasTexture(this.ledCanvas); this.ledTex.colorSpace = THREE.SRGBColorSpace;
    this.ledTex.wrapS = THREE.RepeatWrapping; this.ledTex.repeat.x = -1; this.ledTex.offset.x = 1; // la pantalla se ve desde dentro
    this.ledInfo = { line1: '¿CUÁNTO SABÉS DEL', line2: 'UNDERGROUND ARGENTINO?', tag: 'EN VIVO' };
    const led = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 4.4, 64, 1, true, Math.PI - 0.62, 1.24),
      new THREE.MeshBasicMaterial({ map: this.ledTex, side: THREE.BackSide, toneMapped: false }));
    led.position.set(0, 3.1, 0); this.led = led; s.add(led);
    // marco de neón
    // truss circular superior con focos
    const truss = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.09, 8, 96), new THREE.MeshStandardMaterial({ color: 0x1a2a55, metalness: 0.8, roughness: 0.3 }));
    truss.rotation.x = Math.PI / 2; truss.position.y = 7.4; s.add(truss);
    const truss2 = truss.clone(); truss2.scale.setScalar(0.62); truss2.position.y = 7.9; s.add(truss2);
    const n = 28; this.lamps = [];
    const lampGeo = new THREE.SphereGeometry(0.16, 10, 8);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, col = i % 3 === 0 ? MAGENTA : i % 3 === 1 ? CYAN : BLUE;
      const m = new THREE.Mesh(lampGeo, new THREE.MeshBasicMaterial({ color: col }));
      m.position.set(Math.cos(a) * 7.2, 7.25, Math.sin(a) * 7.2); s.add(m); this.lamps.push(m);
      // haz de luz visible (cono aditivo)
      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 8.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.geometry.translate(0, -4.2, 0); beam.position.copy(m.position); beam.userData = { a, ph: Math.random() * 6 };
      s.add(beam); this.beams.push(beam);
    }
    // tiras de LED alrededor de las gradas
    for (const [r, y, col] of [[9.0, 0.35, CYAN], [10.2, 0.85, BLUE], [11.4, 1.35, MAGENTA], [12.6, 1.85, CYAN]]) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 6, 140), new THREE.MeshBasicMaterial({ color: col }));
      m.rotation.x = Math.PI / 2; m.position.y = y; s.add(m);
    }
    // cortina de fondo oscura (cierra el estudio)
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 30, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x03081c, side: THREE.BackSide }));
    dome.position.y = 8; s.add(dome);
    // estrellas/pantallas laterales
    this.sideLeds = [];
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5), new THREE.MeshBasicMaterial({ color: 0x0a2a7a, transparent: true, opacity: 0.8 }));
      m.position.set(side * 8.2, 3.2, -5.5); m.lookAt(0, 3.2, 0); s.add(m); this.sideLeds.push(m);
    }
  }

  drawLed(t) {
    const c = this.ledCanvas, g = c.getContext('2d'), W = c.width, H = c.height;
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#04143c'); gr.addColorStop(0.5, '#0a3aa8'); gr.addColorStop(1, '#04143c');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // barras animadas tipo ecualizador
    for (let i = 0; i < 64; i++) {
      const h = (Math.sin(t * 2 + i * 0.5) * 0.5 + 0.5) * 120 + 30 + (this.flash * 60);
      g.fillStyle = `rgba(42,212,255,${0.12 + 0.1 * Math.sin(t + i)})`; g.fillRect(i * 32 + 4, H - h, 24, h);
      g.fillRect(i * 32 + 4, 0, 24, h * 0.5);
    }
    const sweep = (t * 260) % (W + 400) - 200; const sg = g.createLinearGradient(sweep - 160, 0, sweep + 160, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(160,220,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#2ad4ff'; g.shadowBlur = 40;
    g.fillStyle = '#fff'; g.font = '900 112px Impact, "Arial Black", sans-serif'; g.fillText(this.ledInfo.line1, W / 2, 200);
    g.fillStyle = '#7fe6ff'; g.font = '900 128px Impact, "Arial Black", sans-serif'; g.fillText(this.ledInfo.line2, W / 2, 350);
    g.shadowBlur = 0; g.fillStyle = '#ff2d6f'; g.fillRect(W / 2 - 170, 520, 340, 66);
    g.fillStyle = '#fff'; g.font = '800 44px Arial'; g.fillText(this.ledInfo.tag, W / 2, 555);
    this.ledTex.needsUpdate = true;
  }
  setLed(line1, line2, tag) { Object.assign(this.ledInfo, { line1, line2, tag }); }

  // ---------- público: instancias animadas ----------
  _crowd() {
    const rows = [[9.2, 0.15], [10.4, 0.65], [11.6, 1.15], [12.8, 1.65], [14.0, 2.15]];
    const people = [];
    // gradas
    const tierMat = new THREE.MeshStandardMaterial({ color: 0x07102c, roughness: 0.8 });
    for (const [r, y] of rows) {
      const tier = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.55, r + 0.55, y + 0.1, 96, 1, true), tierMat); tier.position.y = (y - 0.2) / 2; tier.material.side = THREE.DoubleSide; this.scene.add(tier);
      const deck = new THREE.Mesh(new THREE.RingGeometry(r - 0.45, r + 0.55, 96), new THREE.MeshStandardMaterial({ color: 0x0a1640, roughness: 0.7, side: THREE.DoubleSide }));
      deck.rotation.x = -Math.PI / 2; deck.position.y = y - 0.15; this.scene.add(deck);
      const cnt = Math.floor((2 * Math.PI * r) / 0.78);
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2 + (Math.random() - 0.5) * 0.02;
        if (Math.abs(((a + Math.PI) % (Math.PI * 2)) - Math.PI) < 0.0) continue;
        people.push({ a, r: r + (Math.random() - 0.5) * 0.15, y: y - 0.15, ph: Math.random() * 6.28, sp: 0.8 + Math.random() * 0.5, h: 0.92 + Math.random() * 0.2, hue: Math.random() });
      }
    }
    this.people = people; const N = people.length;
    const bodyG = new THREE.CapsuleGeometry(0.2, 0.34, 4, 8), headG = new THREE.SphereGeometry(0.15, 10, 8), handG = new THREE.SphereGeometry(0.06, 6, 5);
    const bodyM = new THREE.MeshStandardMaterial({ roughness: 0.8, color: 0xffffff }), headM = new THREE.MeshStandardMaterial({ roughness: 0.6, color: 0xffffff });
    this.iBody = new THREE.InstancedMesh(bodyG, bodyM, N); this.iHead = new THREE.InstancedMesh(headG, headM, N); this.iHand = new THREE.InstancedMesh(handG, headM, N * 2);
    const skins = [0xf1c9a5, 0xd9a07a, 0xc68863, 0x8d5a3b, 0xe8b996, 0x6b4128];
    const shirts = [0x14183a, 0x1e2a6e, 0x0e5aa7, 0x2a1d5e, 0x111111, 0x7a1b3e, 0x0a7a8a, 0x3a3a52, 0x1f6b3a, 0xb23a8a];
    const col = new THREE.Color();
    people.forEach((p, i) => {
      this.iBody.setColorAt(i, col.setHex(shirts[(Math.random() * shirts.length) | 0]).multiplyScalar(1.4));
      const sk = col.setHex(skins[(Math.random() * skins.length) | 0]); this.iHead.setColorAt(i, sk); this.iHand.setColorAt(i * 2, sk); this.iHand.setColorAt(i * 2 + 1, sk);
    });
    for (const m of [this.iBody, this.iHead, this.iHand]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = false; m.frustumCulled = false; this.scene.add(m); }
    this._dummy = new THREE.Object3D();
  }

  crowd(mode, secs = 3) { this.crowdMode = mode; this.crowdUntil = this.t + secs; }

  _updateCrowd(t) {
    if (this.crowdMode !== 'idle' && t > this.crowdUntil) this.crowdMode = 'idle';
    const m = this.crowdMode, d = this._dummy, P = this.people;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; const ph = p.ph, s = p.sp;
      let bounce = 0, sway = Math.sin(t * s + ph) * 0.03, lean = 0, handUp = 0.0, clap = 0, turn = 0;
      if (m === 'applause') { bounce = Math.abs(Math.sin(t * 7 + ph)) * 0.07; clap = 1; handUp = 1; sway *= 2; }
      else if (m === 'cheer') { bounce = Math.abs(Math.sin(t * 9 + ph)) * 0.2; handUp = 2; clap = 0.6; }
      else if (m === 'murmur') { turn = Math.sin(t * 2.2 + ph) * 0.5; sway = Math.sin(t * 3 + ph) * 0.05; lean = Math.sin(t * 1.5 + ph) * 0.08; }
      else if (m === 'tense') { lean = 0.1; sway *= 0.2; bounce = 0; }
      else if (m === 'gasp') { bounce = Math.max(0, 0.18 - ((t - (this.crowdUntil - 1.2)) * 0.5)) * Math.abs(Math.sin(ph * 3)); lean = -0.12; }
      else if (m === 'vote') { lean = 0.05; handUp = 0.5; sway = Math.sin(t * 4 + ph) * 0.05; }
      else { bounce = Math.max(0, Math.sin(t * 0.7 + ph) * 0.012); }
      const cx = Math.cos(p.a) * p.r, cz = Math.sin(p.a) * p.r, face = -p.a - Math.PI / 2; // mira al centro
      d.position.set(cx, p.y + 0.52 * p.h + bounce, cz); d.rotation.set(lean, face + sway + turn * 0.3, 0); d.scale.set(1, p.h, 1); d.updateMatrix(); this.iBody.setMatrixAt(i, d.matrix);
      d.position.set(cx, p.y + (0.52 + 0.5) * p.h + bounce + 0.06, cz); d.position.x -= Math.cos(p.a) * -lean * 0.0; d.rotation.set(lean * 1.3, face + sway + turn, 0); d.scale.setScalar(1); d.updateMatrix(); this.iHead.setMatrixAt(i, d.matrix);
      // manos: se juntan al aplaudir, se levantan al festejar
      const fx = -Math.cos(p.a), fz = -Math.sin(p.a); // hacia el centro
      const rx = -fz, rz = fx;
      const gap = clap ? 0.05 + (0.5 + 0.5 * Math.sin(t * 16 + ph)) * 0.18 : 0.26;
      const hy = p.y + (0.52 + 0.28 + handUp * 0.16) * p.h + bounce + (m === 'cheer' ? 0.32 : 0);
      for (let k = 0; k < 2; k++) {
        const sgn = k ? 1 : -1; const out = (handUp ? 0.22 : 0.3);
        d.position.set(cx + fx * out + rx * gap * sgn, hy - (handUp ? 0 : 0.18), cz + fz * out + rz * gap * sgn); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); this.iHand.setMatrixAt(i * 2 + k, d.matrix);
      }
    }
    this.iBody.instanceMatrix.needsUpdate = this.iHead.instanceMatrix.needsUpdate = this.iHand.instanceMatrix.needsUpdate = true;
  }

  // ---------- confeti ----------
  burst(n = 220) {
    if (this.confetti) this.scene.remove(this.confetti.mesh);
    const g = new THREE.PlaneGeometry(0.1, 0.06), m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.InstancedMesh(g, m, n); const d = [], col = new THREE.Color();
    const cols = [CYAN, MAGENTA, 0xffd23a, 0xffffff, 0x7cff6b, BLUE];
    for (let i = 0; i < n; i++) { mesh.setColorAt(i, col.setHex(cols[i % cols.length])); d.push({ p: new THREE.Vector3((Math.random() - 0.5) * 5, 5.5 + Math.random() * 2, (Math.random() - 0.3) * 4), v: new THREE.Vector3((Math.random() - 0.5) * 1.2, -1 - Math.random() * 1.8, (Math.random() - 0.5) * 1.2), r: Math.random() * 6, rv: (Math.random() - 0.5) * 12 }); }
    mesh.frustumCulled = false; this.scene.add(mesh); this.confetti = { mesh, d, life: 7 };
  }
  _updateConfetti(dt) {
    const c = this.confetti; if (!c) return; c.life -= dt; const o = this._dummy;
    c.d.forEach((q, i) => { q.p.addScaledVector(q.v, dt); q.v.x += Math.sin(this.t * 2 + i) * dt * 0.8; q.r += q.rv * dt; if (q.p.y < 0.05) { q.p.y = 0.05; q.v.set(0, 0, 0); q.rv = 0; } o.position.copy(q.p); o.rotation.set(q.r, q.r * 0.7, 0); o.scale.setScalar(1); o.updateMatrix(); c.mesh.setMatrixAt(i, o.matrix); });
    c.mesh.instanceMatrix.needsUpdate = true;
    if (c.life < 0) { this.scene.remove(c.mesh); this.confetti = null; }
  }

  // ---------- cámara ----------
  _rig() { this.look = new THREE.Vector3(); }
  _dir(yaw, pitch = 0) { return new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); }
  setShot(name, dur = 1.6) {
    const s = SHOTS[name]; this.shotName = name; this.shotFrom = { p: this.cam.p.clone(), l: this.cam.l.clone(), fov: this.cam.fov };
    this.shotTo = { p: new THREE.Vector3(...s.p), l: new THREE.Vector3(...s.l), fov: s.fov }; this.shotT = 0; this.shotDur = Math.max(0.0001, dur);
  }
  snapShot() { this.shotT = 1; this.cam.p.copy(this.shotTo.p); this.cam.l.copy(this.shotTo.l); this.cam.fov = this.shotTo.fov; }
  punch(a = 0.05) { this.shake = a; }

  // Introducción cinematográfica: público → giro de 180° → plano frontal de concursante y presentador
  playIntro(onDone) {
    this.cinematic = true; this.cineT = 0; this.cineDone = onDone; this.shotT = 1;
    this.contestant.setState('listen'); this.host.setState('idle');
  }
  _cinema(dt) {
    this.cineT += dt; const T = this.cineT;
    const P1 = 4.2, P2 = 7.4, END = 10.2; // fase 1 multitud, fase 2 giro, fase 3 plano principal
    const m = SHOTS.main, endP = new THREE.Vector3(...m.p), endL = new THREE.Vector3(...m.l);
    const camP = new THREE.Vector3(), camL = new THREE.Vector3(); let fov;
    const startP = new THREE.Vector3(0, 1.75, 2.6);
    if (T < P1) { // mirando de frente al público (detrás de la posición final)
      const k = T / P1; camP.copy(startP).add(new THREE.Vector3(Math.sin(T * 0.4) * 0.15, k * 0.06, k * 0.5));
      const yaw = 0.12 * Math.sin(T * 0.5); camL.copy(camP).add(this._dir(yaw, 0.06).multiplyScalar(10)); fov = 62 - k * 6;
    } else if (T < P2) { // giro suave de 180°, pasando por las gradas laterales
      const k = ease((T - P1) / (P2 - P1)); const yaw = k * Math.PI * 1.0; // 0 → π (de mirar +z a mirar -z)
      camP.copy(startP).lerp(new THREE.Vector3(0, 1.6, 3.6), k); camL.copy(camP).add(this._dir(yaw, 0.06 - k * 0.08).multiplyScalar(10)); fov = 56 - k * 8;
    } else { // aterriza en el plano principal
      const k = ease(Math.min(1, (T - P2) / (END - P2)));
      camP.set(0, 1.6, 3.6).lerp(endP, k); const fromL = camP.clone().add(this._dir(Math.PI, -0.02).multiplyScalar(10)); camL.copy(fromL).lerp(endL, k); fov = 48 + (m.fov - 48) * k;
    }
    this.cam.p.copy(camP); this.cam.l.copy(camL); this.cam.fov = fov;
    // el público festeja
    if (T < P2) this.crowd('applause', 0.5);
    this.cineProgress = T;
    if (T >= END) { this.cinematic = false; this.shotName = 'main'; this.shotTo = { p: endP, l: endL, fov: m.fov }; this.shotT = 1; this.cam.p.copy(endP); this.cam.l.copy(endL); this.cam.fov = m.fov; if (this.cineDone) { const f = this.cineDone; this.cineDone = null; f(); } }
  }

  // ---------- bucle ----------
  update(dt) {
    this.t += dt; const t = this.t;
    if (this.cinematic) this._cinema(dt);
    else if (this.shotTo && this.shotT < 1) {
      this.shotT = Math.min(1, this.shotT + dt / this.shotDur); const k = ease(this.shotT);
      this.cam.p.lerpVectors(this.shotFrom.p, this.shotTo.p, k); this.cam.l.lerpVectors(this.shotFrom.l, this.shotTo.l, k); this.cam.fov = this.shotFrom.fov + (this.shotTo.fov - this.shotFrom.fov) * k;
    }
    const base = this.shotName === 'menu' && !this.cinematic ? 1 : 0;
    // movimiento de cámara en mano / deriva lenta (sutil)
    const dr = this.cinematic ? 0 : this.drift;
    const menuOrbit = base ? Math.sin(t * 0.12) * 1.4 : 0;
    this.camera.position.set(this.cam.p.x + Math.sin(t * 0.35) * 0.05 * dr + menuOrbit, this.cam.p.y + Math.sin(t * 0.5) * 0.025 * dr, this.cam.p.z + Math.sin(t * 0.27) * 0.04 * dr);
    if (this.shake > 0.001) { this.camera.position.x += (Math.random() - 0.5) * this.shake; this.camera.position.y += (Math.random() - 0.5) * this.shake; this.shake *= Math.pow(0.02, dt); }
    this.camera.lookAt(this.cam.l.x + Math.sin(t * 0.3) * 0.04 * dr, this.cam.l.y, this.cam.l.z);
    this.camera.fov = this.cam.fov / Math.max(0.78, this.aspectFix || 1) ; this.camera.updateProjectionMatrix();
    // objetivo de la mirada hacia la "pantalla de preguntas" = cámara (el televidente) un poco abajo
    this.camera.updateMatrixWorld();
    this.screenPoint.copy(this.camera.position).add(new THREE.Vector3(0, -0.15, 0));
    this.contestant.lookAt(this._lookFor(this.contestant)); this.host.lookAt(this._lookFor(this.host));
    this.contestant.update(dt, t); this.host.update(dt, t);
    // luces y vigas
    this.beams.forEach((b, i) => { const a = b.userData.a, ph = b.userData.ph; b.rotation.set(Math.sin(t * 0.6 + ph) * 0.5, 0, Math.cos(t * 0.5 + ph) * 0.5); b.material.opacity = 0.03 + 0.025 * (Math.sin(t * 1.3 + ph) * 0.5 + 0.5) + this.flash * 0.08; });
    this.lamps.forEach((l, i) => l.scale.setScalar(0.85 + 0.25 * Math.sin(t * 3 + i)));
    this.flash = Math.max(0, this.flash - dt * 1.4);
    this.fillM.intensity = 6 + this.flash * 30;
    if (((t * 10) | 0) % 2 === 0 || this.ledInfo.dirty) { this.drawLed(t); this.ledInfo.dirty = false; }
    this._updateCrowd(t); this._updateConfetti(dt);
  }
  setLookMode(who, mode) { who.lookMode = mode; }
  _lookFor(c) {
    const other = c === this.contestant ? this.host : this.contestant; const m = c.lookMode || 'other';
    if (m === 'screen') return this.screenPoint;
    if (m === 'options') return this.screenPoint.clone().add(new THREE.Vector3(0, -0.45, 0));
    if (m === 'crowd') return new THREE.Vector3(c === this.host ? 5 : -5, 3, 7);
    return other.root.position.clone().add(new THREE.Vector3(0, 1.4, 0));
  }
  render() { if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera); }
}
