// Letterloom's input: mouse taps on tiles, and keyboard shortcuts. Every
// control on screen is also a button, so the game plays with mouse alone.
import { SCREEN_PLAY } from './game.js';
import { findWord } from './grid.js';
import { sfx } from './audio.js';

export function wireInput(dom, game, state) {
  dom.grid.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || game.screen !== SCREEN_PLAY) return;
    const index = Number(tile.dataset.index);
    const before = game.path.length;
    game.tap(index);
    if (game.path.length > before) sfx.tap();
    state.hintPath = [];
  });

  dom.weaveBtn.addEventListener('click', () => {
    const result = game.submit();
    if (result === 'ok') {
      const last = game.words[game.words.length - 1];
      if (last.combo) sfx.combo(); else sfx.weave();
    } else if (result === 'short' || result === 'notword') sfx.bad();
    state.hintPath = [];
  });
  dom.clearBtn.addEventListener('click', () => { game.clearPath(); state.hintPath = []; });
  dom.shuffleBtn.addEventListener('click', () => { if (game.shuffle()) sfx.shuffle(); });
  dom.hintBtn.addEventListener('click', () => {
    const path = findWord(game.tiles);
    state.hintPath = path ?? [];
    game.say(path ? 'A word is hiding on the glowing tiles — trace it!' : 'No word on this board. Shuffle!', 'info');
  });
  dom.muteBtn.addEventListener('click', () => {
    dom.muteBtn.textContent = sfx.toggleMute() ? '🔇' : '🔊';
  });

  document.addEventListener('keydown', (event) => {
    if (game.screen !== SCREEN_PLAY) {
      if ((event.key === 'Enter' || event.key === ' ') && game.screen !== SCREEN_PLAY) {
        const btn = document.getElementById('startBtn') ?? document.getElementById('againBtn');
        if (btn) btn.click();
      }
      return;
    }
    if (event.key === 'Enter') {
      const result = game.submit();
      if (result === 'ok') sfx.weave();
      else if (result !== 'idle') sfx.bad();
      state.hintPath = [];
    } else if (event.key === 'Escape') {
      game.clearPath();
      state.hintPath = [];
    } else if (event.key === 's' || event.key === 'S') {
      if (game.shuffle()) sfx.shuffle();
    } else if (event.key === 'h' || event.key === 'H') {
      const path = findWord(game.tiles);
      state.hintPath = path ?? [];
    }
  });
}
