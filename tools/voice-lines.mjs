// Genera audio/voice/lines.json: la lista de frases a grabar con ElevenLabs.
// Uso: node tools/voice-lines.mjs
// Cada frase se guarda como audio/voice/<key>.mp3 y su clave se agrega a audio/voice/index.json.
import { writeFileSync } from 'node:fs';
import { BANK, PRIZES, money } from '../js/questions.js';
import { allLines, voiceKey } from '../js/lines.js';

const lines = allLines(BANK, PRIZES, money).map((text) => ({ key: voiceKey(text), text }));
writeFileSync(new URL('../audio/voice/lines.json', import.meta.url), JSON.stringify(lines, null, 1));
const chars = lines.reduce((a, l) => a + l.text.length, 0);
console.log(`${lines.length} frases, ${chars} caracteres -> audio/voice/lines.json`);
