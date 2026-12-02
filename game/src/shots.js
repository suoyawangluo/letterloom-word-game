// The screenshot scenes behind ?shot=title|play|thread|end. Each one plays the
// real rules forward from a fresh board with the seeded random source, so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. No scene cheats: every woven word is a real dictionary word
// traced on the real grid.
import { findWord, findWordThrough } from './grid.js';
import { SCREEN_OVER, SCREEN_PLAY } from './game.js';

/** Weave one autopilot word; returns false when the board holds no word. */
function autoWeave(game) {
  const path = findWord(game.tiles);
  if (!path) return false;
  game.path = path.slice();
  return game.submit() === 'ok';
}

/** Weave until a thread combo lands (or 10 tries pass), then leave the banner up. */
function autoCombo(game) {
  for (let i = 0; i < 10; i += 1) {
    // First try a word that crosses the thread on purpose.
    let path = findWordThrough(game.tiles, game.thread);
    if (!path) path = findWord(game.tiles);
    if (!path) return;
    game.path = path.slice();
    if (game.submit() !== 'ok') return;
    const woven = game.words[game.words.length - 1];
    if (woven && woven.combo) {
      game.comboFlash = 2.5;
      return;
    }
  }
}

/**
 * Set `game` to the named scene and return the hint path to glow, if any.
 * The caller renders once and freezes the clock, so the shot is stable.
 */
export function stageShot(name, game) {
  game.start();
  if (name === 'play') {
    autoWeave(game);
    autoWeave(game);
    game.timeLeft = 72;
    const path = findWord(game.tiles);
    if (path) game.path = path.slice();
    return [];
  }
  if (name === 'thread') {
    autoWeave(game);
    autoWeave(game);
    autoCombo(game);
    game.timeLeft = 58;
    return [];
  }
  if (name === 'end') {
    let guard = 0;
    while (game.screen === SCREEN_PLAY && guard < 60) {
      guard += 1;
      if (!autoWeave(game)) game.shuffle();
      game.tick(7);
    }
    game.timeLeft = 0;
    game.screen = SCREEN_OVER;
    return [];
  }
  // title (or anything else): a fresh board under the how-to panel.
  game.screen = 'title';
  return [];
}

export { SCREEN_PLAY, SCREEN_OVER };
