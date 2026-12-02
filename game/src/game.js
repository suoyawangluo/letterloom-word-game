// Letterloom's rules: one 90-second round, weave words from the grid, and
// chain through your own thread for double points. The state machine is
// title -> playing -> over; every transition is explicit, so the screenshots
// can stage each screen exactly.
import { SIZE, MIN_WORD, canExtend, newGrid, pathWord, weave } from './grid.js';
import { isWord } from './words.js';

export const ROUND_SECONDS = 90;
export const TARGET_SCORE = 150;
export const MAX_SHUFFLES = 3;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Points for a word of `len` letters: length squared, plus a long-word bonus. */
export function basePoints(len) {
  return len * len + (len >= 6 ? 10 : 0);
}

/** Rank title for a final score. */
export function rankFor(score) {
  if (score >= 220) return 'Grand Loomkeeper';
  if (score >= 150) return 'Master Weaver';
  if (score >= 100) return 'Journeyman Weaver';
  if (score >= 50) return 'Apprentice Weaver';
  return 'Loose Thread';
}

export class Game {
  constructor(rand) {
    this.rand = rand;
    this.screen = SCREEN_TITLE;
    this.tiles = newGrid(rand);
    this.thread = []; // tiles of the last woven word, still glowing
    this.path = []; // tiles of the word being traced now
    this.score = 0;
    this.timeLeft = ROUND_SECONDS;
    this.words = []; // { word, points, combo } in weave order
    this.shufflesLeft = MAX_SHUFFLES;
    this.message = '';
    this.messageKind = '';
    this.bestWord = '';
    this.comboFlash = 0; // seconds left on the x2 banner
  }

  start() {
    this.screen = SCREEN_PLAY;
    this.timeLeft = ROUND_SECONDS;
    this.score = 0;
    this.words = [];
    this.thread = [];
    this.path = [];
    this.bestWord = '';
    this.shufflesLeft = MAX_SHUFFLES;
    this.say('Weave words — cross your thread for x2!', 'info');
  }

  /** Advance the clock by `dt` seconds; ends the round at zero. */
  tick(dt) {
    if (this.screen !== SCREEN_PLAY) return;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.comboFlash > 0) this.comboFlash = Math.max(0, this.comboFlash - dt);
    if (this.timeLeft <= 0) {
      this.screen = SCREEN_OVER;
      this.path = [];
    }
  }

  /** Tap a tile: extend the path, or backtrack when it is the last tile. */
  tap(index) {
    if (this.screen !== SCREEN_PLAY) return;
    const at = this.path.indexOf(index);
    if (at === this.path.length - 1) {
      this.path.pop();
      return;
    }
    if (at >= 0) return; // already in the path, not at its end: ignore
    if (canExtend(this.path, index)) this.path.push(index);
  }

  clearPath() {
    this.path = [];
  }

  /** The word currently traced, as the player sees it. */
  currentWord() {
    return pathWord(this.tiles, this.path);
  }

  /** Submit the traced word. Returns 'ok' | 'short' | 'notword'. */
  submit() {
    if (this.screen !== SCREEN_PLAY) return 'idle';
    const word = this.currentWord();
    if (this.path.length < MIN_WORD) {
      this.say(`Too short — words need ${MIN_WORD}+ letters.`, 'bad');
      this.path = [];
      return 'short';
    }
    if (!isWord(word)) {
      this.say(`"${word.toUpperCase()}" is not in the loom's book.`, 'bad');
      this.path = [];
      return 'notword';
    }
    const combo = this.path.some((i) => this.thread.includes(i));
    let points = basePoints(word.length);
    if (combo) points *= 2;
    this.score += points;
    if (!this.bestWord || word.length > this.bestWord.length) this.bestWord = word;
    this.words.push({ word, points, combo });
    this.thread = weave(this.tiles, this.path, this.rand);
    this.path = [];
    if (combo) {
      this.comboFlash = 2.5;
      this.say(`THREAD COMBO x2! "${word.toUpperCase()}" +${points}`, 'good');
    } else {
      this.say(`"${word.toUpperCase()}" woven for +${points}.`, 'good');
    }
    return 'ok';
  }

  /** Shuffle the board (limited per round). Thread and path are cleared. */
  shuffle() {
    if (this.screen !== SCREEN_PLAY || this.shufflesLeft <= 0) return false;
    this.shufflesLeft -= 1;
    this.tiles = newGrid(this.rand);
    this.thread = [];
    this.path = [];
    this.say(`Shuffled — ${this.shufflesLeft} shuffle${this.shufflesLeft === 1 ? '' : 's'} left.`, 'info');
    return true;
  }

  say(text, kind) {
    this.message = text;
    this.messageKind = kind;
  }
}
