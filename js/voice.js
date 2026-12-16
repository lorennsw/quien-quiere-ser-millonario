import { voiceKey } from './lines.js';

// Reproduce la voz pregrabada del presentador (mp3 generados con ElevenLabs en audio/voice/).
// audio/voice/index.json lista las claves disponibles; si falta un audio, play() devuelve null
// y el juego usa la voz del navegador.
// play() devuelve una promesa que se resuelve con true cuando el audio terminó entero
// (false si no se pudo reproducir o se cortó con stop()). idle() espera a que termine el actual.
export class Voice {
  constructor(audio) {
    this.audio = audio; this.keys = new Set(); this.cur = null; this.done = null; this._res = null; this.cache = new Map();
    fetch('audio/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((k) => { this.keys = new Set(k); }).catch(() => {});
  }
  has(text) { return this.keys.has(voiceKey(text)); }
  url(text) { return `audio/voice/${voiceKey(text)}.mp3`; }
  // precarga los audios que vienen para que no haya demora al empezar a hablar
  preload(...texts) {
    for (const t of texts) {
      if (!t || !this.has(t)) continue; const k = voiceKey(t); if (this.cache.has(k)) continue;
      const a = new Audio(this.url(t)); a.preload = 'auto'; a.load(); this.cache.set(k, a);
      if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value);
    }
  }
  stop() {
    if (this.cur) { this.cur.pause(); this.cur = null; }
    if (this._res) { const r = this._res; this._res = null; r(false); }
  }
  idle() { return this.done || Promise.resolve(true); }
  play(text) {
    if (!this.audio.voiceOn || !this.has(text)) return null;
    this.stop(); this.audio.stopSpeak();
    const k = voiceKey(text), a = this.cache.get(k) || new Audio(this.url(text)); this.cache.delete(k);
    a.currentTime = 0; a.volume = 1; this.cur = a;
    const p = new Promise((res) => {
      let t = 0;
      const fin = (ok) => { clearTimeout(t); if (this._res === fin) this._res = null; if (this.cur === a) this.cur = null; res(ok); };
      this._res = fin;
      a.onended = () => fin(true); a.onerror = () => fin(false);
      // red de seguridad por si el navegador nunca avisa el final
      a.onloadedmetadata = () => { clearTimeout(t); t = setTimeout(() => fin(true), (a.duration || 30) * 1000 + 4000); };
      t = setTimeout(() => fin(true), 45000);
      a.play().catch(() => fin(false));
    });
    this.done = p; return p;
  }
}
