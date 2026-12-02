// Letterloom's bootstrap: read ?seed= and ?shot= from the URL, build the game,
// and run the clock. In shot mode the scene is staged once and the clock is
// frozen, so a screenshot is the same frame every time.
import { mulberry32 } from './random.js';
import { Game } from './game.js';
import { buildDom, render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';
import { settle } from './grid.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '7') || 7;
const shot = params.get('shot');

const game = new Game(mulberry32(seed));
const dom = buildDom();
const state = { hintPath: [] };
wireInput(dom, game, state);

let hintPath = [];
if (shot) {
  hintPath = stageShot(shot, game);
  render(dom, game, hintPath);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    game.tick(dt);
    render(dom, game, state.hintPath);
    settle(game.tiles);
    requestAnimationFrame(loop);
  };
  render(dom, game, state.hintPath);
  requestAnimationFrame(loop);
}
