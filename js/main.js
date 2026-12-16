import { Stage } from './stage.js';
import { AudioEngine } from './audio.js';
import { Game } from './game.js';

const canvas = document.getElementById('gl');
let stage;
try { stage = new Stage(canvas); } catch (e) {
  document.getElementById('nogl').style.display = 'flex'; throw e;
}
const audio = new AudioEngine();
const game = new Game(stage, audio);
window.__game = game; window.__stage = stage; // útil para depurar desde la consola

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  stage.update(dt); stage.render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.getElementById('loading').remove();
