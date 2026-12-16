// Frases del presentador + utilidades para la voz pregrabada (ElevenLabs).
export const SAY = {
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
export const fmt = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k] ?? '');

// Clave estable de cada texto (FNV-1a 32 bits): nombre del mp3 en audio/voice/<clave>.mp3
export function voiceKey(text) {
  let h = 0x811c9dc5;
  for (const ch of text.normalize('NFC')) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

// Todas las frases que el juego puede decir con texto fijo (las que dependen de la opción elegida
// quedan fuera y usan la voz del navegador).
export function allLines(BANK, PRIZES, money) {
  const out = new Set(), add = (t) => out.add(t);
  for (const k of ['welcome', 'start', 'final', 'near', 'sure', 'ok', 'f5050', 'fpub', 'fswap', 'win']) SAY[k].forEach(add);
  SAY.tense.filter((t) => !t.includes('{')).forEach(add);
  SAY.bad.filter((t) => !t.includes('{')).forEach(add);
  for (let n = 1; n <= 15; n++) SAY.ask.forEach((t) => add(fmt(t, { n, p: money(PRIZES[n - 1]) })));
  [5, 10].forEach((n) => add(fmt(SAY.safe[0], { p: money(PRIZES[n - 1]) })));
  [0, ...PRIZES.slice(0, 14)].forEach((v) => add(fmt(SAY.quit[0], { p: money(v) })));
  for (const t in BANK) for (const q of BANK[t]) { add(q.q); add(q.fact); }
  return [...out];
}
