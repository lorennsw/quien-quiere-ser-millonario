import * as THREE from 'three';

// Personajes 3D procedurales: esqueleto de articulaciones (torso, cabeza, hombros, codos)
// animado con interpolación exponencial entre poses + movimiento procedural (respiración, parpadeo, gestos).

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.05, ...o });
const mesh = (geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r);
  m.castShadow = true; m.receiveShadow = true; return m;
};
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const REST = {
  torsoX: 0.03, torsoY: 0, torsoZ: 0,
  headYaw: 0, headPitch: 0, headRoll: 0, track: 1,
  lx: -0.08, ly: -0.36, lz: 0.05, le: -1.06,
  rx: -0.07, ry: 0.11, rz: -0.26, re: -1.01,
  brow: 0, browTilt: 0, smile: 0.25, mouth: 0, eyeWide: 0, bob: 0, bobSpeed: 8,
};

export class Character {
  constructor(kind) {
    this.kind = kind; // 'contestant' | 'host'
    this.root = new THREE.Group();
    this.cur = { ...REST }; this.tgt = { ...REST };
    this.state = 'idle'; this.stateT = 0; this.talking = false;
    this.lookTarget = new THREE.Vector3(0, 1.4, 5); this.lookEye = new THREE.Vector3();
    this.blinkT = 2; this.blink = 0; this.seed = Math.random() * 100;
    this._build();
  }

  _build() {
    const c = this.kind === 'contestant';
    const skin = M(c ? 0xd9a07a : 0xe8b996, { roughness: 0.55 });
    const shirt = M(c ? 0x1c1c2b : 0x0c1030, { roughness: 0.8 });
    const pants = M(c ? 0x2a3f6e : 0x0a0d24, { roughness: 0.85 });
    this.mats = { skin, shirt };

    // ---- silla ----
    const chair = new THREE.Group();
    const chairMat = M(0x0a1230, { roughness: 0.35, metalness: 0.6 });
    const glow = new THREE.MeshBasicMaterial({ color: 0x2ad4ff });
    chair.add(mesh(new THREE.BoxGeometry(0.62, 0.08, 0.6), chairMat, [0, 0.47, -0.02]));
    chair.add(mesh(new THREE.BoxGeometry(0.64, 0.015, 0.62), glow, [0, 0.43, -0.02]));
    chair.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.43, 12), chairMat, [0, 0.215, -0.02]));
    chair.add(mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.04, 24), chairMat, [0, 0.02, -0.02]));
    chair.add(mesh(new THREE.BoxGeometry(0.58, 0.82, 0.07), chairMat, [0, 0.95, -0.34], [1, 1, 1], [-0.08, 0, 0]));
    chair.add(mesh(new THREE.BoxGeometry(0.02, 0.84, 0.02), glow, [0.3, 0.95, -0.31], [1, 1, 1], [-0.08, 0, 0]));
    chair.add(mesh(new THREE.BoxGeometry(0.02, 0.84, 0.02), glow, [-0.3, 0.95, -0.31], [1, 1, 1], [-0.08, 0, 0]));
    this.root.add(chair);

    // ---- piernas (sentado) ----
    const legGeo = new THREE.CapsuleGeometry(c ? 0.095 : 0.08, 0.34, 6, 12);
    for (const sx of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(sx * 0.12, 0.58, 0.02); this.root.add(hip);
      hip.add(mesh(legGeo, pants, [0, 0, 0.26], [1, 1, 1], [Math.PI / 2, 0, 0]));
      const knee = new THREE.Group(); knee.position.set(0, 0, 0.5); hip.add(knee);
      knee.add(mesh(legGeo, pants, [0, -0.27, 0], [0.95, 1.1, 0.95]));
      const shoe = mesh(new THREE.BoxGeometry(0.15, 0.09, 0.3), M(c ? 0xf2f2f2 : 0x14141c, { roughness: 0.4 }), [0, -0.52, 0.06]);
      knee.add(shoe);
      if (c) knee.add(mesh(new THREE.BoxGeometry(0.153, 0.02, 0.303), M(0x2ad4ff, { emissive: 0x2ad4ff, emissiveIntensity: 0.6 }), [0, -0.565, 0.06]));
    }

    // ---- torso ----
    this.torso = new THREE.Group(); this.torso.position.set(0, 0.6, 0); this.root.add(this.torso);
    const tGeo = new THREE.CapsuleGeometry(0.2, c ? 0.34 : 0.3, 8, 16);
    this.torso.add(mesh(tGeo, shirt, [0, 0.32, 0], [1.2, 1, 0.78]));
    this.torso.add(mesh(new THREE.SphereGeometry(0.13, 12, 8), shirt, [0, 0.62, 0], [1.4, 0.6, 0.9])); // trapecios
    if (c) {
      // sudadera oversize con capucha y cadena
      this.torso.add(mesh(new THREE.TorusGeometry(0.115, 0.05, 8, 16), shirt, [0, 0.64, -0.02], [1.2, 1, 1], [Math.PI / 2.3, 0, 0]));
      this.torso.add(mesh(new THREE.SphereGeometry(0.15, 12, 8), shirt, [0, 0.62, -0.1], [1.2, 1, 0.7]));
      const chain = mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 24), M(0xffc83a, { metalness: 1, roughness: 0.2, emissive: 0x553300, emissiveIntensity: 0.4 }), [0, 0.5, 0.13], [1.1, 1.4, 1], [0.35, 0, 0]);
      this.torso.add(chain);
      this.torso.add(mesh(new THREE.SphereGeometry(0.03, 8, 8), M(0xffc83a, { metalness: 1, roughness: 0.2 }), [0, 0.37, 0.165]));
      // logo UG en el pecho
      this.torso.add(mesh(new THREE.BoxGeometry(0.12, 0.04, 0.005), new THREE.MeshBasicMaterial({ color: 0x2ad4ff }), [0.0, 0.2, 0.158], [1, 1, 1], [-0.1, 0, 0]));
    } else {
      // camisa blanca + corbatín + solapas
      this.torso.add(mesh(new THREE.BoxGeometry(0.16, 0.46, 0.02), M(0xf4f6ff), [0, 0.36, 0.158], [1, 1, 1], [-0.04, 0, 0]));
      this.torso.add(mesh(new THREE.ConeGeometry(0.035, 0.06, 4), M(0xff2d6f, { emissive: 0x550018 }), [0.04, 0.58, 0.18], [1, 1, 0.4], [0, 0, -Math.PI / 2]));
      this.torso.add(mesh(new THREE.ConeGeometry(0.035, 0.06, 4), M(0xff2d6f, { emissive: 0x550018 }), [-0.04, 0.58, 0.18], [1, 1, 0.4], [0, 0, Math.PI / 2]));
      this.torso.add(mesh(new THREE.SphereGeometry(0.018, 8, 8), M(0xff2d6f), [0, 0.58, 0.185]));
      for (const sx of [-1, 1]) this.torso.add(mesh(new THREE.BoxGeometry(0.07, 0.44, 0.03), shirt, [sx * 0.115, 0.36, 0.16], [1, 1, 1], [-0.03, 0, sx * -0.16]));
      this.torso.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.02), M(0x2ad4ff, { emissive: 0x2ad4ff, emissiveIntensity: 1 }), [0.1, 0.45, 0.18])); // pin
    }

    // ---- cabeza ----
    this.neck = new THREE.Group(); this.neck.position.set(0, 0.7, 0); this.torso.add(this.neck);
    this.neck.add(mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12), skin, [0, 0.04, 0]));
    this.head = new THREE.Group(); this.head.position.set(0, 0.2, 0.01); this.neck.add(this.head);
    this.head.add(mesh(new THREE.SphereGeometry(0.16, 28, 20), skin, [0, 0, 0], [1, 1.1, 1.04]));
    this.head.add(mesh(new THREE.SphereGeometry(0.09, 16, 12), skin, [0, -0.09, 0.05], [1.05, 0.8, 0.9])); // mentón
    for (const sx of [-1, 1]) this.head.add(mesh(new THREE.SphereGeometry(0.03, 8, 8), skin, [sx * 0.158, -0.01, 0], [0.5, 1, 0.9]));
    this.head.add(mesh(new THREE.SphereGeometry(0.026, 10, 8), skin, [0, -0.02, 0.165], [1, 1.1, 1])); // nariz
    // ojos
    this.eyes = [];
    for (const sx of [-1, 1]) {
      const eye = new THREE.Group(); eye.position.set(sx * 0.062, 0.035, 0.14); this.head.add(eye);
      eye.add(mesh(new THREE.SphereGeometry(0.034, 14, 10), M(0xffffff, { roughness: 0.2 }), [0, 0, 0], [1.1, 1, 0.7]));
      const pupil = mesh(new THREE.SphereGeometry(0.0185, 10, 8), M(0x120a08, { roughness: 0.1 }), [0, 0, 0.018]);
      eye.add(pupil); eye.userData.pupil = pupil;
      this.eyes.push(eye);
    }
    // cejas
    this.brows = [];
    const browMat = M(c ? 0x1b1109 : 0x120c08);
    for (const sx of [-1, 1]) {
      const b = new THREE.Group(); b.position.set(sx * 0.064, 0.09, 0.14); this.head.add(b);
      b.add(mesh(new THREE.BoxGeometry(0.058, 0.012, 0.012), browMat, [0, 0, 0]));
      b.userData.sx = sx; this.brows.push(b);
    }
    // boca
    this.mouthG = new THREE.Group(); this.mouthG.position.set(0, -0.075, 0.148); this.head.add(this.mouthG);
    this.smileArc = mesh(new THREE.TorusGeometry(0.035, 0.0065, 6, 14, Math.PI), M(0x5a1f1a), [0, 0.015, 0], [1, -1, 1], [0, 0, 0]);
    this.mouthG.add(this.smileArc);
    this.mouthOpen = mesh(new THREE.SphereGeometry(0.03, 12, 8), M(0x2a0606), [0, 0, 0], [1, 0.05, 0.4]);
    this.mouthG.add(this.mouthOpen);
    this.teeth = mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), M(0xffffff), [0, 0.008, 0.012]);
    this.mouthG.add(this.teeth);

    // pelo / gorra
    if (c) {
      const cap = M(0x0a0a12, { roughness: 0.6 });
      this.head.add(mesh(new THREE.SphereGeometry(0.172, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), cap, [0, 0.05, -0.012], [1, 1.02, 1.06], [-0.2, 0, 0]));
      const brim = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20, -Math.PI / 2 - 0.95, 1.9), M(0x0a0a12, { side: THREE.DoubleSide }));
      brim.rotation.x = -Math.PI / 2 + 0.22; brim.position.set(0, 0.105, 0.09); brim.castShadow = true; this.head.add(brim);
      this.head.add(mesh(new THREE.BoxGeometry(0.06, 0.03, 0.005), new THREE.MeshBasicMaterial({ color: 0x2ad4ff }), [0, 0.125, 0.16], [1, 1, 1], [-0.55, 0, 0]));
      this.head.add(mesh(new THREE.SphereGeometry(0.1, 12, 8), M(0x1b1109), [0, -0.02, -0.1], [1.4, 1, 0.7])); // pelo largo atrás
    } else {
      const hair = M(0x120c08, { roughness: 0.35 });
      this.head.add(mesh(new THREE.SphereGeometry(0.168, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.03, -0.012], [1.02, 1.08, 1.08], [-0.28, 0, 0]));
      this.head.add(mesh(new THREE.SphereGeometry(0.09, 12, 8), hair, [0, 0.14, 0.085], [1.3, 0.6, 1], [0.2, 0, 0])); // jopo
      // barba de candado
      this.head.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), hair, [0, -0.145, 0.085], [1, 0.55, 0.7]));
    }

    // ---- brazos ----
    const armMat = shirt, foreMat = c ? shirt : shirt;
    this.arms = {};
    for (const side of ['l', 'r']) {
      const sx = side === 'l' ? 1 : -1;
      const sh = new THREE.Group(); sh.position.set(sx * 0.255, 0.6, 0); this.torso.add(sh);
      sh.add(mesh(new THREE.SphereGeometry(0.07, 12, 10), armMat));
      sh.add(mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 12), armMat, [0, -0.15, 0]));
      const el = new THREE.Group(); el.position.set(0, -0.3, 0); sh.add(el);
      el.add(mesh(new THREE.SphereGeometry(0.052, 10, 8), armMat));
      el.add(mesh(new THREE.CapsuleGeometry(0.047, 0.2, 6, 12), foreMat, [0, -0.15, 0]));
      if (!c) el.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), M(0xf4f6ff), [0, -0.3, 0]));
      const hand = new THREE.Group(); hand.position.set(0, -0.34, 0); el.add(hand);
      hand.add(mesh(new THREE.SphereGeometry(0.052, 12, 10), skin, [0, 0, 0], [1, 1.15, 0.8]));
      hand.add(mesh(new THREE.SphereGeometry(0.02, 8, 8), skin, [sx * -0.04, 0.0, 0.025]));
      this.arms[side] = { sh, el, hand, sx };
    }
    if (!c) { // micrófono en la mano derecha del presentador
      const mic = new THREE.Group(); mic.position.set(0, -0.03, 0.04); mic.rotation.x = -0.4;
      mic.add(mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.17, 10), M(0x15151c, { metalness: 0.7, roughness: 0.3 }), [0, 0.04, 0]));
      mic.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), M(0xc9d3e6, { metalness: 0.8, roughness: 0.3 }), [0, 0.15, 0]));
      mic.add(mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 16), new THREE.MeshBasicMaterial({ color: 0x2ad4ff }), [0, 0.125, 0], [1, 1, 1], [Math.PI / 2, 0, 0]));
      this.arms.r.hand.add(mic);
    }
  }

  setState(s) { if (this.state !== s) { this.state = s; this.stateT = 0; } }
  snapPose() { this._snapN = 4; }
  setTalking(v) { this.talking = v; }
  lookAt(v) { this.lookTarget.copy(v); }

  // --- definiciones de poses (ángulos resueltos numéricamente para que la mano llegue a barbilla/frente/rodillas...) ---
  _pose(t) {
    const P = {}; const s = this.state, c = this.kind === 'contestant';
    const n1 = Math.sin(t * 1.3 + this.seed), n2 = Math.sin(t * 2.1 + this.seed * 2), n3 = Math.sin(t * 0.7 + this.seed * 3);
    const arm = (side, x, y, z, e) => { P[side + 'x'] = x; P[side + 'y'] = y; P[side + 'z'] = z; P[side + 'e'] = e; };
    if (c) {
      switch (s) {
        case 'read': // mira la pantalla de preguntas, manos sobre las rodillas
          Object.assign(P, { torsoX: 0.1, headPitch: -0.02, smile: 0.1, brow: 0.25 }); break;
        case 'think': // mano en la barbilla, cabeza inclinada, mira las opciones
          Object.assign(P, { torsoX: 0.12, torsoZ: 0.03, headRoll: 0.14, headPitch: 0.06, smile: -0.1, brow: -0.15, browTilt: 0.25 });
          arm('r', -2.02, -0.3, 0.92, -1.61 + n2 * 0.03); break;
        case 'doubt': // duda: golpecitos en la barbilla y mira alternando opciones
          Object.assign(P, { torsoX: 0.14, headRoll: -0.12, headPitch: 0.05, smile: -0.2, brow: 0.1, browTilt: 0.35 });
          arm('r', -2.02, -0.3, 0.92, -1.61 + Math.sin(t * 6) * 0.08); break;
        case 'select': // se decide: manos juntas, mira al presentador
          Object.assign(P, { torsoX: 0.0, headPitch: -0.02, smile: 0.15, brow: 0.3 });
          arm('l', -0.24, -0.65, 0.01, -1.63); arm('r', 0.03, 0.03, -0.81, -1.61); break;
        case 'joy':
          Object.assign(P, { torsoX: -0.1, headPitch: -0.2, smile: 1, mouth: 0.8, brow: 0.5, bob: 0.07, bobSpeed: 11 });
          arm('l', -2.75, 0, -0.5, -0.35); arm('r', -2.75, 0, -0.5, -0.35); break;
        case 'sad': // decepción: mano en la frente, cabeza gacha
          Object.assign(P, { torsoX: 0.25, headPitch: 0.28, headRoll: 0.1, smile: -1, browTilt: 0.7, track: 0.2 });
          arm('r', -2.46, -0.46, 0.55, -0.91); break;
        case 'shock': // sorpresa: manos a la cara
          Object.assign(P, { torsoX: -0.1, headPitch: -0.08, smile: -0.3, mouth: 0.6, brow: 1, eyeWide: 1 });
          arm('r', -1.84, -0.3, 0.64, -1.56); arm('l', -1.88, -0.19, 0, -2.32); break;
        case 'lifeline': // interacción con el comodín: señala hacia adelante
          Object.assign(P, { torsoX: 0.05, smile: 0.7, brow: 0.5 });
          arm('r', -1.55 + Math.sin(t * 3) * 0.06, 0.1, -0.2, -0.3); break;
        case 'clap':
          Object.assign(P, { smile: 1, mouth: 0.2, brow: 0.3 });
          arm('l', -0.24, -0.65, 0.01, -1.63 + Math.sin(t * 16) * 0.1); arm('r', 0.03, 0.03, -0.81, -1.61 + Math.sin(t * 16) * 0.1); break;
        default: Object.assign(P, { smile: 0.25, brow: 0.05 });
      }
    } else {
      const talk = this.talking ? 1 : 0;
      arm('r', -0.5, -0.63, -0.09, -2.07); // micrófono cerca del pecho
      arm('l', 0.03 - talk * (0.6 + n1 * 0.4), -0.33, 0.08 + talk * (0.25 + n3 * 0.2), -1.64 - talk * (0.1 + n2 * 0.35));
      switch (s) {
        case 'suspense': // gesto de suspense: inclinado, mano girando lentamente
          Object.assign(P, { torsoX: 0.18, headPitch: 0.02, headRoll: -0.1, smile: 0, brow: 0.55, eyeWide: 0.2 });
          arm('l', -0.63, -0.44 + Math.sin(t * 2.4) * 0.25, -0.22, -1.53 + Math.sin(t * 1.6) * 0.15); break;
        case 'celebrate':
          Object.assign(P, { torsoX: -0.08, headPitch: -0.15, smile: 1, mouth: 0.7, brow: 0.5, bob: 0.04, bobSpeed: 10 });
          arm('l', -2.7, 0, -0.5, -0.3); arm('r', -2.3, 0, -0.45, -0.7); break;
        case 'sorry':
          Object.assign(P, { torsoX: 0.1, headPitch: 0.2, headRoll: 0.08, smile: -0.7, browTilt: 0.6 });
          arm('l', -0.04, -0.42, -0.31, -1.7); break;
        case 'point':
          Object.assign(P, { smile: 0.5, brow: 0.3 }); arm('l', -1.5, -0.2, -0.15, -0.3 + Math.sin(t * 2) * 0.1); break;
        case 'listen':
          Object.assign(P, { smile: 0.4, brow: 0.2 }); arm('l', 0.03, -0.33, 0.08, -1.64); break;
        default: Object.assign(P, { smile: 0.5, brow: 0.2, torsoX: 0.03 });
      }
    }
    return P;
  }

  update(dt, t, parent) {
    this.stateT += dt;
    const target = { ...REST, ...this._pose(t) };
    const speed = this._snapN-- > 0 ? 1000 : (this.state === 'joy' || this.state === 'celebrate' || this.state === 'shock') ? 9 : 4.2;
    for (const k in target) this.cur[k] = damp(this.cur[k], target[k], this._snapN >= 0 ? 1000 : (k === 'mouth' || k === 'bob' || k === 'bobSpeed' ? 14 : speed), dt);
    const p = this.cur;

    // procedural
    const breathe = Math.sin(t * 1.6 + this.seed) * 0.008;
    const bob = Math.abs(Math.sin(t * p.bobSpeed)) * p.bob;
    this.torso.position.y = 0.6 + bob + breathe * 0.5;
    this.torso.rotation.set(p.torsoX + breathe, p.torsoY + Math.sin(t * 0.5 + this.seed) * 0.02, p.torsoZ + Math.sin(t * 0.4 + this.seed) * 0.012);

    // mirada: head yaw/pitch hacia el objetivo (en espacio local de la raíz)
    this.root.updateWorldMatrix(true, false);
    const local = this.root.worldToLocal(this.lookTarget.clone());
    const fromHead = local.sub(new THREE.Vector3(0, 1.4, 0.05));
    let yaw = Math.atan2(fromHead.x, fromHead.z), pitch = -Math.atan2(fromHead.y, Math.hypot(fromHead.x, fromHead.z));
    yaw = clamp(yaw - this.torso.rotation.y, -1.0, 1.0); pitch = clamp(pitch - p.torsoX, -0.55, 0.6);
    const tr = p.track;
    this._yaw = damp(this._yaw ?? 0, yaw * tr, 6, dt); this._pitch = damp(this._pitch ?? 0, pitch * tr, 6, dt);
    const talkNod = this.talking ? Math.sin(t * 5.5 + this.seed) * 0.035 : 0;
    const talkYaw = this.talking ? Math.sin(t * 2.3 + this.seed) * 0.05 : 0;
    this.neck.rotation.set(0, 0, 0);
    this.head.rotation.set(this._pitch + p.headPitch + talkNod, this._yaw + p.headYaw + talkYaw, p.headRoll, 'YXZ');
    // ojos
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = 2 + Math.random() * 3; this.blink = 0.14; }
    this.blink = Math.max(0, this.blink - dt);
    const blinkK = this.blink > 0 ? 0.08 : 1;
    const gazeX = clamp(yaw * tr - this._yaw, -0.5, 0.5) * 0.9 + (this.state === 'doubt' ? Math.sin(t * 3.2) * 0.45 : this.state === 'think' ? Math.sin(t * 1.2) * 0.25 : 0);
    const gazeY = clamp(pitch * tr - this._pitch, -0.4, 0.4) * 0.6;
    for (const e of this.eyes) {
      e.scale.set(1 + p.eyeWide * 0.1, blinkK * (1 + p.eyeWide * 0.3), 1);
      e.userData.pupil.position.x = gazeX * 0.03; e.userData.pupil.position.y = -gazeY * 0.03;
    }
    // cejas
    for (const b of this.brows) {
      b.position.y = 0.09 + p.brow * 0.025 + p.eyeWide * 0.01;
      b.rotation.z = -b.userData.sx * (p.browTilt * 0.5) * 1 + (p.brow < -0.05 ? b.userData.sx * p.brow * 0.5 : 0);
    }
    // boca
    const speak = this.talking ? (0.25 + Math.abs(Math.sin(t * 13 + this.seed)) * (0.5 + 0.5 * Math.sin(t * 3.1))) : 0;
    const open = clamp(Math.max(p.mouth, speak), 0, 1);
    this.mouthOpen.scale.y = 0.05 + open * 0.9;
    this.mouthOpen.scale.x = 1 - open * 0.15;
    this.smileArc.scale.set(1 + Math.abs(p.smile) * 0.15, -clamp(p.smile, -1, 1) * 0.9, 1);
    this.smileArc.position.y = p.smile >= 0 ? 0.015 : -0.018 + 0.003;
    this.mouthOpen.position.y = -open * 0.012 + (p.smile > 0.5 ? 0 : 0);
    this.teeth.visible = open > 0.25 && open < 0.95 || p.smile > 0.7;
    this.teeth.position.y = 0.005 + open * 0.01 - 0.0;
    this.mouthOpen.visible = open > 0.06;
    this.smileArc.visible = open < 0.5 || p.smile > 0.5;

    // brazos
    const apply = (a, x, y, z, e) => {
      a.sh.rotation.set(x, y * a.sx, z * a.sx, 'ZXY'); a.el.rotation.set(e, 0, 0);
    };
    apply(this.arms.l, p.lx, p.ly, p.lz, p.le);
    apply(this.arms.r, p.rx, p.ry, p.rz, p.re);
    // microgesto mano con micrófono (presentador)
    if (this.kind === 'host') this.arms.r.sh.rotation.x += Math.sin(t * 1.1) * 0.02;
  }
}
