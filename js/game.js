import * as THREE from 'three';
import { PRIZES, SAFE, money, tierOf, buildRun, prep, BANK } from './questions.js';

const $ = (s) => document.querySelector(s);
const LET = ['A', 'B', 'C', 'D'];
const pick = (a) => a[(Math.random() * a.length) | 0];

const SAY = {
  welcome: ['¡Muy buenas noches y bienvenidos a «¿Cuánto sabés del underground argentino?»! Hoy tenemos a un concursante que dice conocer la escena de verdad. ¡Vamos a comprobarlo!'],
  start: ['Es momento de jugar. Tenés quince preguntas por delante y tres comodines. ¿Listo?'],
  ask: ['Atención, esta pregunta vale {p}.', 'Vamos con la pregunta número {n}, por {p}.', 'Pregunta {n}. En juego: {p}.'],
  final: ['Estamos llegando a la pregunta final. Un millón de pesos. Todo el estudio contiene el aliento.'],
  near: ['Estamos muy cerca. Esta es una pregunta para verdaderos conocedores.'],
  sure: ['¿Estás seguro de esa respuesta?', '¿Es tu respuesta final?', 'Es momento de tomar una decisión. ¿Estás seguro?'],
  tense: ['Dijiste {l}: {a}. Veamos...', 'Vamos a ver si tu intuición no falla...', 'Silencio en el estudio... la respuesta es...'],
  ok: ['¡Respuesta correcta!', '¡Correcto! Qué manera de conocer la escena.', '¡Exacto! El público está de pie.'],
  bad: ['Lamentablemente, esa no era la respuesta.', 'Uhh... lamentablemente, no. La respuesta correcta era la {l}.'],
  safe: ['¡Punto de seguridad! Pase lo que pase, te llevás {p}.'],
  f5050: ['Vamos a eliminar dos respuestas incorrectas. Cincuenta cincuenta.'],
  fpub: ['Vamos a ver qué opina el público. Estudio, ¡voten!'],
  fswap: ['Cambiamos la pregunta. Una nueva, de la misma dificultad.'],
  win: ['¡Un millón de pesos! ¡Sos un verdadero conocedor del underground argentino!'],
  quit: ['Una decisión inteligente. Te retirás con {p}.'],
  lose: ['Te vas con {p}. Gracias por jugar.'],
};
const fmt = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k] ?? '');

export class Game {
  constructor(stage, audio) {
    this.stage = stage; this.audio = audio; this.run = null; this.idx = 0; this.token = 0; this.phase = 'menu';
    this.lifelines = { f: true, p: true, s: true }; this.sel = -1; this.locked = true; this.elim = new Set();
    this.buildLadder(); this.bind();
    stage.setLookMode(stage.contestant, 'other'); stage.setLookMode(stage.host, 'other');
    this.menu();
  }

  // ---------- UI base ----------
  buildLadder() {
    const ul = $('#ladder'); ul.innerHTML = '';
    for (let i = 14; i >= 0; i--) {
      const li = document.createElement('li'); li.dataset.i = i; if (SAFE.includes(i + 1)) li.classList.add('safe');
      li.innerHTML = `<b>${i + 1}</b><span>${money(PRIZES[i])}</span>`; ul.appendChild(li);
    }
  }
  bind() {
    document.querySelectorAll('.opt').forEach((b, i) => b.addEventListener('click', () => this.choose(i)));
    $('#btnPlay').onclick = () => this.start();
    $('#btnHow').onclick = () => this.modal('how'); $('#btnCred').onclick = () => this.modal('cred');
    document.querySelectorAll('.close').forEach((b) => (b.onclick = () => this.modal(null)));
    $('#btnConfirm').onclick = () => this.confirm();
    $('#btnQuit').onclick = () => this.quit();
    $('#llF').onclick = () => this.llFifty(); $('#llP').onclick = () => this.llPublic(); $('#llS').onclick = () => this.llSwap();
    $('#btnSkip').onclick = () => this.skipIntro();
    $('#btnAgain').onclick = () => this.start(true); $('#btnMenu').onclick = () => this.menu();
    $('#tMusic').onclick = (e) => { this.audio.init(); this.audio.setMusic(!this.audio.musicOn); e.currentTarget.classList.toggle('off', !this.audio.musicOn); };
    $('#tVoice').onclick = (e) => { this.audio.init(); this.audio.setVoice(!this.audio.voiceOn); e.currentTarget.classList.toggle('off', !this.audio.voiceOn); };
    $('#tFull').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
    addEventListener('keydown', (e) => {
      if (this.phase === 'cinematic' && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) return this.skipIntro();
      if (this.phase !== 'ask' || this.locked) return;
      const k = e.key.toUpperCase(); const i = LET.indexOf(k);
      if (i >= 0) this.choose(i); else if (e.key === 'Enter' && this.sel >= 0) this.confirm();
    });
    addEventListener('pointerdown', () => this.audio.init(), { once: true });
  }
  modal(which) {
    $('#modalHow').classList.toggle('on', which === 'how'); $('#modalCred').classList.toggle('on', which === 'cred');
    $('#veil').classList.toggle('on', !!which);
  }
  show(sel, on) { $(sel).classList.toggle('on', on); }
  sleep(ms) { const tk = this.token; ms *= (window.__FAST ? 0.04 : 1); return new Promise((res, rej) => setTimeout(() => (tk === this.token ? res() : rej('abort')), ms)); }
  async say(text, ms) {
    const st = this.stage; st.host.setTalking(true); this.caption(text); this.audio.speak(text);
    await this.sleep(ms ?? Math.max(1400, text.length * 62)); st.host.setTalking(false);
  }
  caption(t) { const c = $('#caption'); if (!t) return c.classList.remove('on'); c.textContent = t; c.classList.add('on'); }

  // ---------- menú / intro ----------
  menu() {
    this.token++; this.phase = 'menu'; const st = this.stage;
    document.body.className = 'is-menu'; this.modal(null); this.show('#end', false); this.caption('');
    st.cinematic = false; st.setShot('menu', 1.2); st.contestant.setState('listen'); st.host.setState('idle'); st.crowd('idle', 1);
    st.setLed('¿CUÁNTO SABÉS DEL', 'UNDERGROUND ARGENTINO?', 'EN VIVO');
    this.audio.setMode('menu'); this.audio.stopSpeak();
  }
  start(skipIntro = false) {
    this.audio.init(); this.token++; this.phase = 'cinematic'; const st = this.stage;
    this.run = buildRun(); this.idx = 0; this.lifelines = { f: true, p: true, s: true }; this.sel = -1;
    ['llF', 'llP', 'llS'].forEach((id) => $('#' + id).classList.remove('used'));
    this.modal(null); this.show('#end', false);
    document.body.className = 'is-cine'; this.audio.setMode('calm'); st.contestant.setState('listen'); st.host.setState('idle');
    this.refreshLadder(); this.hideQuestion();
    const done = () => { if (this.phase !== 'cinematic') return; document.body.className = 'is-play'; this.phase = 'show'; this.show_().catch(() => {}); };
    this.introDone = done;
    if (skipIntro) { st.cinematic = false; st.setShot('main', 0.01); st.snapShot(); done(); return; }
    st.playIntro(done); this.audio.whoosh();
    // locución de apertura durante el giro
    const tk = this.token; setTimeout(() => { if (tk === this.token && this.phase === 'cinematic') { st.host.setTalking(true); this.caption(SAY.welcome[0]); this.audio.speak(SAY.welcome[0]); this.audio.applause(4, 0.3); } }, 5200);
  }
  skipIntro() { if (this.phase === 'cinematic') { this.stage.cineT = 10.3; } }

  async show_() {
    const st = this.stage; st.host.setTalking(false);
    try {
      st.contestant.setState('listen'); st.host.setState('idle'); this.caption('');
      await this.say(SAY.start[0]); await this.ask();
    } catch (e) { if (e !== 'abort') throw e; }
  }

  // ---------- preguntas ----------
  refreshLadder() {
    document.querySelectorAll('#ladder li').forEach((li) => { const i = +li.dataset.i; li.classList.toggle('cur', i === this.idx); li.classList.toggle('done', i < this.idx); });
    const prize = PRIZES[this.idx];
    this.stage.setLed('¿CUÁNTO SABÉS DEL', 'UNDERGROUND ARGENTINO?', `PREGUNTA ${this.idx + 1}  ·  ${money(prize)}`);
  }
  hideQuestion() { this.show('#qpanel', false); this.caption(''); }
  renderQuestion(reveal = true) {
    const q = this.run.picked[this.idx]; this.elim = new Set(); this.sel = -1;
    $('#qtext').textContent = q.q; $('#qnum').textContent = `PREGUNTA ${this.idx + 1} · ${money(PRIZES[this.idx])}`;
    document.querySelectorAll('.opt').forEach((b, i) => { b.className = 'opt'; b.querySelector('.t').textContent = q.options[i]; b.querySelector('.bar').style.width = '0'; b.querySelector('.pc').textContent = ''; b.disabled = true; });
    $('#btnConfirm').classList.remove('on'); this.show('#qpanel', true);
    document.querySelectorAll('.opt').forEach((b) => b.classList.add('hid'));
  }
  async revealOptions() {
    const els = document.querySelectorAll('.opt');
    for (let i = 0; i < 4; i++) { els[i].classList.remove('hid'); els[i].classList.add('pop'); this.audio.blip(); await this.sleep(380); }
  }
  async ask() {
    const st = this.stage, i = this.idx, q = this.run.picked[i]; this.phase = 'show'; this.locked = true;
    this.refreshLadder(); this.renderQuestion();
    // plano según dificultad: más cerrado en las difíciles
    st.setShot(i >= 13 ? 'push' : i >= 10 ? 'two' : 'main', 2.2);
    st.contestant.setState('read'); st.stage_look = 'screen'; st.setLookMode(st.contestant, 'screen'); st.setLookMode(st.host, 'other');
    this.audio.setMode(i >= 10 ? 'tension' : 'calm');
    st.host.setState('idle');
    if (i === 14) await this.say(SAY.final[0]); else if (i === 13) await this.say(SAY.near[0]);
    await this.say(fmt(pick(SAY.ask), { n: i + 1, p: money(PRIZES[i]) }), 2200);
    st.contestant.setState('read'); st.host.setState('listen'); st.setLookMode(st.host, 'other');
    await this.say(q.q, Math.max(2200, q.q.length * 48));
    await this.revealOptions();
    // el concursante piensa
    st.host.setState('listen'); this.thinking();
    document.querySelectorAll('.opt').forEach((b) => (b.disabled = false)); this.locked = false; this.phase = 'ask';
    this.caption('Elegí una respuesta (clic o teclas A-D)…'); $('#llRow').classList.remove('lock');
  }
  thinking() {
    const st = this.stage; st.contestant.setState('think'); st.setLookMode(st.contestant, 'options');
    clearTimeout(this._doubt); this._doubt = setTimeout(() => { if (this.phase === 'ask' && this.sel < 0) st.contestant.setState('doubt'); }, 6500);
  }
  choose(i) {
    if (this.locked || this.phase !== 'ask' || this.elim.has(i)) return;
    const st = this.stage; this.audio.select(); this.sel = i;
    document.querySelectorAll('.opt').forEach((b, k) => b.classList.toggle('sel', k === i));
    st.contestant.setState('select'); st.setLookMode(st.contestant, 'other'); st.host.setState('listen');
    $('#btnConfirm').classList.add('on'); $('#btnConfirm').textContent = `CONFIRMAR ${LET[i]}`;
    this.caption(pick(SAY.sure)); this.audio.speak($('#caption').textContent); st.host.setTalking(true); setTimeout(() => st.host.setTalking(false), 1600);
  }
  async confirm() {
    if (this.locked || this.sel < 0) return; this.locked = true; this.phase = 'reveal';
    const st = this.stage, q = this.run.picked[this.idx], s = this.sel, ok = s === q.correct, el = document.querySelectorAll('.opt');
    $('#btnConfirm').classList.remove('on'); $('#llRow').classList.add('lock'); clearTimeout(this._doubt);
    try {
      el[s].classList.add('lock'); this.audio.hit(); st.punch(0.03);
      st.contestant.setState('select'); st.setLookMode(st.contestant, 'other'); st.host.setState('suspense'); st.setLookMode(st.host, 'other');
      st.setShot(this.idx >= 10 ? 'push' : 'two', 3); st.crowd('tense', 8); this.audio.setMode('tension');
      await this.say(fmt(pick(SAY.tense), { l: LET[s], a: q.options[s] }), 2600);
      // pausa dramática con latidos
      st.host.setTalking(false); this.caption('');
      const beats = 3 + Math.floor(this.idx / 5);
      for (let b = 0; b < beats; b++) { this.audio.heartbeat(); el[s].classList.toggle('blink'); await this.sleep(950); }
      el[s].classList.remove('blink'); this.audio.setMode('off');
      await this.sleep(500);
      if (ok) await this.correct(s); else await this.wrong(s);
    } catch (e) { if (e !== 'abort') throw e; }
  }
  async correct(s) {
    const st = this.stage, el = document.querySelectorAll('.opt'), n = this.idx + 1;
    el[s].classList.remove('sel'); el[s].classList.add('right'); this.audio.correct(); st.flash = 1; st.punch(0.04);
    const safe = SAFE.includes(n), last = n === 15;
    st.contestant.setState('joy'); st.host.setState('celebrate'); st.crowd(last || safe ? 'cheer' : 'applause', 4); this.audio.applause(last ? 6 : 3.2, 0.4);
    if (last) { st.burst(280); this.audio.win(); }
    await this.say(last ? SAY.win[0] : pick(SAY.ok), last ? 4200 : 1800);
    if (safe && !last) await this.say(fmt(SAY.safe[0], { p: money(PRIZES[this.idx]) }), 3200);
    this.caption(this.run.picked[this.idx].fact); await this.sleep(Math.max(3200, this.run.picked[this.idx].fact.length * 42));
    if (last) return this.end('win', PRIZES[14]);
    this.idx++; st.contestant.setState('listen'); st.host.setState('idle'); this.audio.setMode(this.idx >= 10 ? 'tension' : 'calm'); await this.ask();
  }
  async wrong(s) {
    const st = this.stage, q = this.run.picked[this.idx], el = document.querySelectorAll('.opt');
    el[s].classList.remove('sel'); el[s].classList.add('bad'); this.audio.wrong(); st.punch(0.06); st.flash = 0.4;
    st.contestant.setState('shock'); st.crowd('gasp', 2); this.audio.gasp();
    await this.sleep(700); el[q.correct].classList.add('right', 'blink2');
    st.contestant.setState('sad'); st.host.setState('sorry'); st.crowd('murmur', 3.5); this.audio.murmur(3); st.setShot('main', 2.2);
    await this.say(fmt(pick(SAY.bad), { l: `${LET[q.correct]}: ${q.options[q.correct]}` }), 3600);
    this.caption(q.fact); await this.sleep(Math.max(3000, q.fact.length * 42));
    const safeWin = this.idx >= 10 ? PRIZES[9] : this.idx >= 5 ? PRIZES[4] : 0;
    this.end('lose', safeWin);
  }
  async quit() {
    if (this.phase !== 'ask' || this.locked) return;
    const b = $('#btnQuit'); if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = '¿SEGURO? CLIC DE NUEVO'; setTimeout(() => { delete b.dataset.arm; b.textContent = 'RETIRARME'; }, 3000); return; }
    delete b.dataset.arm; b.textContent = 'RETIRARME'; this.locked = true; clearTimeout(this._doubt);
    const prize = this.idx > 0 ? PRIZES[this.idx - 1] : 0, st = this.stage;
    try { st.contestant.setState('select'); st.host.setState('listen'); await this.say(fmt(SAY.quit[0], { p: money(prize) }), 2800); st.crowd('applause', 3); this.audio.applause(3, 0.3); await this.sleep(1200); this.end('quit', prize); } catch (e) { if (e !== 'abort') throw e; }
  }

  // ---------- comodines ----------
  usable(k) { return this.phase === 'ask' && !this.locked && this.lifelines[k]; }
  use(k, id) { this.lifelines[k] = false; $('#' + id).classList.add('used'); this.audio.lifeline(); }
  async llFifty() {
    if (!this.usable('f')) return; this.use('f', 'llF'); const st = this.stage, q = this.run.picked[this.idx];
    this.locked = true; st.contestant.setState('lifeline'); st.setLookMode(st.contestant, 'other');
    const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct).sort(() => Math.random() - 0.5).slice(0, 2);
    try {
      await this.say(SAY.f5050[0], 2600);
      wrong.forEach((i) => { this.elim.add(i); const b = document.querySelectorAll('.opt')[i]; b.classList.add('out'); b.classList.remove('sel'); });
      if (this.elim.has(this.sel)) { this.sel = -1; $('#btnConfirm').classList.remove('on'); }
      this.audio.hit(); await this.sleep(600); this.locked = false; this.thinking(); this.caption('Quedan dos opciones. ¡Elegí!');
    } catch (e) { if (e !== 'abort') throw e; }
  }
  async llPublic() {
    if (!this.usable('p')) return; this.use('p', 'llP'); const st = this.stage, q = this.run.picked[this.idx];
    this.locked = true; st.contestant.setState('lifeline'); st.host.setState('point');
    // el público acierta menos a medida que sube la dificultad
    const conf = Math.max(0.38, 0.9 - this.idx * 0.035), live = [0, 1, 2, 3].filter((i) => !this.elim.has(i));
    const w = live.map((i) => (i === q.correct ? conf * 100 : (Math.random() * 0.5 + 0.5) * (1 - conf) * 100 / (live.length - 1 || 1) * 2));
    const tot = w.reduce((a, b) => a + b, 0); let pcs = w.map((x) => Math.round((x / tot) * 100)); pcs[pcs.length - 1] += 100 - pcs.reduce((a, b) => a + b, 0);
    try {
      await this.say(SAY.fpub[0], 2600); st.crowd('vote', 4); this.audio.murmur(3); st.setShot('wide', 1.6); await this.sleep(2200);
      st.setShot(this.idx >= 10 ? 'two' : 'main', 1.6);
      live.forEach((i, k) => { const b = document.querySelectorAll('.opt')[i]; b.querySelector('.bar').style.width = pcs[k] + '%'; b.querySelector('.pc').textContent = pcs[k] + '%'; });
      st.crowd('applause', 1.5); this.audio.applause(1.5, 0.2); st.contestant.setState('think'); st.host.setState('listen');
      await this.sleep(900); this.locked = false; this.thinking(); this.caption('El público opinó. La decisión es tuya.');
    } catch (e) { if (e !== 'abort') throw e; }
  }
  async llSwap() {
    if (!this.usable('s')) return; this.use('s', 'llS'); const st = this.stage; this.locked = true; clearTimeout(this._doubt);
    const t = tierOf(this.idx); let pool = this.run.spare[t];
    if (!pool.length) { const alt = Object.keys(this.run.spare).sort((a, b) => Math.abs(['easy', 'medium', 'hard', 'extreme'].indexOf(a) - ['easy', 'medium', 'hard', 'extreme'].indexOf(t)) - Math.abs(['easy', 'medium', 'hard', 'extreme'].indexOf(b) - ['easy', 'medium', 'hard', 'extreme'].indexOf(t))).find((k) => this.run.spare[k].length); pool = alt ? this.run.spare[alt] : []; }
    try {
      st.contestant.setState('lifeline'); await this.say(SAY.fswap[0], 2400);
      const nq = pool.length ? pool.shift() : null;
      if (nq) { const old = this.run.picked[this.idx]; this.run.picked[this.idx] = prep(nq); }
      this.audio.whoosh(); this.hideQuestion(); await this.sleep(500); st.contestant.setState('read'); st.setLookMode(st.contestant, 'screen');
      this.renderQuestion(); await this.say(this.run.picked[this.idx].q, Math.max(2000, this.run.picked[this.idx].q.length * 48));
      await this.revealOptions(); document.querySelectorAll('.opt').forEach((b) => (b.disabled = false)); this.locked = false; this.phase = 'ask'; this.thinking(); this.caption('Elegí una respuesta…');
    } catch (e) { if (e !== 'abort') throw e; }
  }

  // ---------- final ----------
  end(kind, prize) {
    this.phase = 'end'; const st = this.stage; this.audio.setMode('calm'); clearTimeout(this._doubt);
    const title = kind === 'win' ? '¡SOS UN MAESTRO DEL UNDERGROUND!' : kind === 'quit' ? 'TE RETIRASTE A TIEMPO' : 'FIN DEL JUEGO';
    $('#endTitle').textContent = title; $('#endPrize').textContent = money(prize);
    $('#endMsg').textContent = kind === 'win' ? 'Respondiste las 15 preguntas. El estudio entero es tuyo.' : kind === 'quit' ? `Respondiste ${this.idx} de 15 preguntas.` : `Llegaste a la pregunta ${this.idx + 1} de 15. ${prize ? 'El punto de seguridad te salvó parte del premio.' : 'Esta vez sin premio.'}`;
    $('#end').className = 'on ' + kind; this.caption(''); this.hideQuestion();
    if (kind !== 'win') { st.contestant.setState(kind === 'quit' ? 'listen' : 'sad'); }
    st.setShot('wide', 2.5);
  }
}
