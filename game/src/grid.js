// The Letterloom grid: a 5x5 board of letter tiles. Words are traced through
// neighbouring tiles (8 directions, no tile twice in one path). Weaving a word
// consumes its tiles: fresh letters fall in, and the woven path stays behind
// as a coloured thread the next word can cross for a combo.
import { drawLetter } from './random.js';
import { WORDS, isWord } from './words.js';

export const SIZE = 5;
export const MIN_WORD = 3;

export function key(row, col) {
  return row * SIZE + col;
}

export function neighbours(index) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const out = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) out.push(key(r, c));
    }
  }
  return out;
}

/** A fresh grid of random letters from `rand`. */
export function newGrid(rand) {
  const tiles = [];
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    tiles.push({ letter: drawLetter(rand), fresh: false });
  }
  return tiles;
}

/** The word spelled by `path` (an array of tile indexes) on `tiles`. */
export function pathWord(tiles, path) {
  return path.map((i) => tiles[i].letter).join('').toLowerCase();
}

/** Can `index` extend `path`? Adjacent to its last tile and not already in it. */
export function canExtend(path, index) {
  if (path.length === 0) return true;
  if (path.includes(index)) return false;
  return neighbours(path[path.length - 1]).includes(index);
}

/**
 * Weave `path` into the grid: its tiles are replaced by fresh letters, and the
 * path itself is returned as the new thread. Returns the woven path.
 */
export function weave(tiles, path, rand) {
  for (const i of path) {
    tiles[i] = { letter: drawLetter(rand), fresh: true };
  }
  return path.slice();
}

/** Clear the just-dealt "fresh" glow after one render tick. */
export function settle(tiles) {
  for (const t of tiles) t.fresh = false;
}

/**
 * Depth-first search for any dictionary word on the board, longest first
 * (up to 8 letters). Returns the path or null. Used by the hint button and
 * by the screenshot autopilot, so a scene can play the real rules forward.
 */
export function findWord(tiles, maxLen = 8) {
  // Try longer words first: start from every tile, preferring 6+ letter paths.
  for (let len = maxLen; len >= MIN_WORD; len -= 1) {
    for (let start = 0; start < tiles.length; start += 1) {
      const found = dfsBounded(tiles, [start], len);
      if (found) return found;
    }
  }
  return null;
}

function dfsBounded(tiles, path, targetLen) {
  const word = pathWord(tiles, path);
  if (path.length === targetLen) return isWord(word) ? path.slice() : null;
  if (!hasPrefix(word)) return null;
  for (const n of neighbours(path[path.length - 1])) {
    if (path.includes(n)) continue;
    const found = dfsBounded(tiles, [...path, n], targetLen);
    if (found) return found;
  }
  return null;
}

/**
 * Find a dictionary word whose path crosses at least one tile of `thread`
 * (the previous weave's tiles), longest first. The screenshot autopilot
 * uses it to stage a real thread combo on demand.
 */
export function findWordThrough(tiles, thread, maxLen = 8) {
  if (!thread || thread.length === 0) return findWord(tiles, maxLen);
  for (let len = maxLen; len >= MIN_WORD; len -= 1) {
    for (let start = 0; start < tiles.length; start += 1) {
      const found = dfsThrough(tiles, [start], len, thread);
      if (found) return found;
    }
  }
  return null;
}

function dfsThrough(tiles, path, targetLen, thread) {
  const word = pathWord(tiles, path);
  if (path.length === targetLen) {
    return isWord(word) && path.some((i) => thread.includes(i)) ? path.slice() : null;
  }
  if (!hasPrefix(word)) return null;
  for (const n of neighbours(path[path.length - 1])) {
    if (path.includes(n)) continue;
    const found = dfsThrough(tiles, [...path, n], targetLen, thread);
    if (found) return found;
  }
  return null;
}

// Prefix index, built once from the dictionary.
let prefixSet = null;
export function hasPrefix(prefix) {
  if (prefixSet === null) {
    prefixSet = new Set();
    // WORDS is imported lazily here to keep this module's import list short.
    for (const w of WORDS) {
      for (let i = 1; i <= w.length; i += 1) prefixSet.add(w.slice(0, i));
    }
  }
  return prefixSet.has(prefix);
}
