// Audio 100 % sintetizado con WebAudio (sin archivos externos).
export class AudioEngine {
  constructor() {
    this.ctx = null; this.musicOn = true; this.voiceOn = true;
    this.mode = 'off'; this.step = 0; this.timer = null; this.noiseBuf = null;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(c.destination);
    this.music = c.createGain(); this.music.gain.value = this.musicOn ? 0.5 : 0; this.music.connect(this.master);
    this.sfx = c.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    const len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    this.timer = setInterval(() => this._tick(), 125);
  }
  setMusic(on) { this.musicOn = on; if (this.music) this.music.gain.setTargetAtTime(on ? 0.5 : 0, this.ctx.currentTime, 0.1); }
  setVoice(on) { this.voiceOn = on; if (!on && window.speechSynthesis) speechSynthesis.cancel(); }
  // modos: menu | calm | tension | off
  setMode(m) { this.mode = m; }

  _tone(f, t, dur, type = 'sine', vol = 0.2, dest = this.music, glide = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(f * glide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  _noise(t, dur, freq, q, vol, dest = this.sfx, type = 'bandpass') {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.15, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  _tick() {
    if (!this.ctx || this.mode === 'off') return;
    const t = this.ctx.currentTime + 0.05, s = this.step++, m = this.mode;
    const mid = (n) => 440 * Math.pow(2, (n - 69) / 12);
    if (m === 'menu' || m === 'calm') {
      const bass = [38, 38, 41, 36][(s >> 4) & 3];
      if (s % 4 === 0) this._tone(mid(bass), t, 0.45, 'sawtooth', 0.09);
      if (s % 8 === 4 || s % 16 === 10) this._tone(mid(bass + 12), t, 0.2, 'square', 0.03);
      const arp = [0, 3, 7, 10, 12, 10, 7, 3];
      if (s % 2 === 0) this._tone(mid(bass + 24 + arp[(s >> 1) & 7]), t, 0.22, 'triangle', m === 'menu' ? 0.07 : 0.045);
      if (s % 4 === 2) this._noise(t, 0.05, 7000, 2, 0.05, this.music, 'highpass');
      if (s % 8 === 0) this._tone(55, t, 0.25, 'sine', 0.2, this.music, 0.5);
    } else if (m === 'tension') {
      const bass = [36, 36, 37, 36][(s >> 4) & 3];
      if (s % 2 === 0) this._tone(mid(bass), t, 0.28, 'sawtooth', 0.08);
      if (s % 4 === 0) this._tone(55, t, 0.2, 'sine', 0.3, this.music, 0.5);
      if (s % 8 === 0) this._tone(mid(bass + 24), t, 1.0, 'sine', 0.025);
      if (s % 16 === 8) this._tone(mid(bass + 25), t, 1.0, 'sine', 0.02);
    }
  }
  heartbeat() { if (!this.ctx) return; const t = this.ctx.currentTime; this._tone(60, t, 0.18, 'sine', 0.5, this.sfx, 0.6); this._tone(55, t + 0.18, 0.2, 'sine', 0.35, this.sfx, 0.6); }
  blip() { if (this.ctx) this._tone(880, this.ctx.currentTime, 0.1, 'square', 0.06, this.sfx); }
  select() { if (!this.ctx) return; const t = this.ctx.currentTime; this._tone(440, t, 0.12, 'triangle', 0.18, this.sfx); this._tone(660, t + 0.07, 0.18, 'triangle', 0.15, this.sfx); }
  whoosh() { if (this.ctx) this._noise(this.ctx.currentTime, 0.8, 900, 0.7, 0.18); }
  hit() { if (!this.ctx) return; const t = this.ctx.currentTime; this._tone(80, t, 0.8, 'sine', 0.6, this.sfx, 0.4); this._noise(t, 0.4, 300, 0.5, 0.25); }
  correct() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone(f, t + i * 0.1, 0.9, 'triangle', 0.18, this.sfx));
    [261.6, 329.6, 392].forEach((f) => this._tone(f, t + 0.3, 1.2, 'sawtooth', 0.06, this.sfx));
  }
  wrong() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    [311, 277, 233, 196].forEach((f, i) => this._tone(f, t + i * 0.22, 0.7, 'sawtooth', 0.12, this.sfx, 0.9));
    this._tone(65, t, 1.6, 'sine', 0.5, this.sfx, 0.7);
  }
  win() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const seq = [523, 523, 523, 659, 784, 659, 784, 1047, 1319];
    seq.forEach((f, i) => { this._tone(f, t + i * 0.16, 0.5, 'triangle', 0.2, this.sfx); this._tone(f / 2, t + i * 0.16, 0.5, 'sawtooth', 0.05, this.sfx); });
  }
  lifeline() { if (!this.ctx) return; const t = this.ctx.currentTime; this._tone(300, t, 0.5, 'sawtooth', 0.12, this.sfx, 3); this._tone(900, t + 0.35, 0.3, 'triangle', 0.15, this.sfx); }
  applause(dur = 2.5, vol = 0.35) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    for (let i = 0; i < dur * 14; i++) this._noise(t + i * (dur / (dur * 14)) + Math.random() * 0.03, 0.09, 1800 + Math.random() * 2500, 0.8, vol * (0.3 + Math.random() * 0.7) * Math.min(1, (dur * 14 - i) / 10));
    this._noise(t, dur, 2500, 0.4, vol * 0.5);
  }
  murmur(dur = 2) { if (!this.ctx) return; const t = this.ctx.currentTime; this._noise(t, dur, 500, 1.5, 0.2); this._noise(t + 0.2, dur, 800, 2, 0.12); }
  gasp() { if (this.ctx) this._noise(this.ctx.currentTime, 0.5, 1400, 1, 0.25); }

  // Voz del presentador (Web Speech API, si el navegador la ofrece)
  // Devuelve una promesa que se resuelve cuando termina de hablar (o enseguida si no hay voz).
  speak(text) {
    if (!this.voiceOn || !('speechSynthesis' in window)) return Promise.resolve();
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[¿¡]/g, ''));
      const vs = speechSynthesis.getVoices();
      const v = vs.find((x) => /es-AR/i.test(x.lang)) || vs.find((x) => /es-(MX|US|419)/i.test(x.lang)) || vs.find((x) => /^es/i.test(x.lang));
      if (v) u.voice = v; u.lang = v ? v.lang : 'es-AR'; u.rate = 1.02; u.pitch = 0.9; u.volume = 0.95;
      this.speaking = new Promise((res) => {
        const cap = setTimeout(res, text.length * 95 + 2500); // algunos navegadores no avisan el final
        u.onend = u.onerror = () => { clearTimeout(cap); res(); };
      });
      speechSynthesis.speak(u);
      return this.speaking;
    } catch (e) { return Promise.resolve(); }
  }
  speakIdle() { return this.speaking || Promise.resolve(); }
  stopSpeak() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
}
