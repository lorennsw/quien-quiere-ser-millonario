import { voiceKey } from './lines.js';

// Reproduce la voz pregrabada del presentador (mp3 generados con ElevenLabs en audio/voice/).
// audio/voice/index.json lista las claves disponibles; si falta un audio, play() devuelve null
// y el juego usa la voz del navegador.
export class Voice {
  constructor(audio) {
    this.audio = audio; this.keys = new Set(); this.cur = null;
    fetch('audio/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((k) => { this.keys = new Set(k); }).catch(() => {});
  }
  has(text) { return this.keys.has(voiceKey(text)); }
  stop() { if (this.cur) { this.cur.pause(); this.cur = null; } }
  play(text) {
    if (!this.audio.voiceOn || !this.has(text)) return null;
    this.stop(); this.audio.stopSpeak();
    const a = new Audio(`audio/voice/${voiceKey(text)}.mp3`); this.cur = a; a.volume = 1;
    return new Promise((res) => { a.onended = a.onerror = () => res(); a.play().catch(() => res()); });
  }
}
