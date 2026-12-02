// Letterloom's look: DOM rendering. The grid is a row of buttons so the game
// is playable by mouse and keyboard alike, and every letter stays readable
// when a screenshot is shrunk to a contact sheet.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, TARGET_SCORE } from './game.js';
import { SIZE } from './grid.js';
import { rankFor } from './game.js';

const LETTER_COLORS = ['#f4d35e', '#ee964b', '#f95738', '#7fb069', '#4cc9f0'];

export function buildDom() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="top">
      <div class="brand"><span class="logo">🧵</span><div><h1>LETTERLOOM</h1><p>weave words from a living grid</p></div></div>
      <div class="meters">
        <div class="meter"><span>TIME</span><strong id="time">90</strong></div>
        <div class="meter"><span>SCORE</span><strong id="score">0</strong></div>
        <div class="meter"><span>GOAL</span><strong>${TARGET_SCORE}</strong></div>
      </div>
    </header>
    <main>
      <section class="board-wrap">
        <div id="grid" class="grid" role="grid" aria-label="letter grid"></div>
        <div id="tray" class="tray">
          <div id="word" class="word">&nbsp;</div>
          <div class="actions">
            <button id="weaveBtn" class="primary">Weave it ↵</button>
            <button id="clearBtn">Clear</button>
            <button id="shuffleBtn">Shuffle (<span id="shuffles">3</span>)</button>
            <button id="hintBtn">Hint</button>
            <button id="muteBtn">🔊</button>
          </div>
          <p id="message" class="message" role="status"></p>
        </div>
        <aside id="log" class="log"><h2>Woven words</h2><ol id="wordList"></ol></aside>
      </section>
    </main>
    <div id="overlay" class="overlay"></div>`;
  return {
    grid: document.getElementById('grid'),
    word: document.getElementById('word'),
    time: document.getElementById('time'),
    score: document.getElementById('score'),
    shuffles: document.getElementById('shuffles'),
    message: document.getElementById('message'),
    wordList: document.getElementById('wordList'),
    overlay: document.getElementById('overlay'),
    weaveBtn: document.getElementById('weaveBtn'),
    clearBtn: document.getElementById('clearBtn'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    hintBtn: document.getElementById('hintBtn'),
    muteBtn: document.getElementById('muteBtn'),
  };
}

function tileColor(index) {
  return LETTER_COLORS[index % LETTER_COLORS.length];
}

export function render(dom, game, hintPath) {
  // Clock, score, shuffles.
  dom.time.textContent = String(Math.ceil(game.timeLeft));
  dom.time.classList.toggle('low', game.timeLeft <= 10 && game.screen === SCREEN_PLAY);
  dom.score.textContent = String(game.score);
  dom.score.classList.toggle('goal', game.score >= TARGET_SCORE);
  dom.shuffles.textContent = String(game.shufflesLeft);

  // Current word.
  const word = game.currentWord();
  dom.word.textContent = word ? word.toUpperCase() : '\u00a0';
  dom.word.classList.toggle('ready', word.length >= 3);

  // Message line.
  dom.message.textContent = game.message;
  dom.message.className = `message ${game.messageKind}`;

  // Grid tiles.
  if (dom.grid.children.length !== SIZE * SIZE) {
    dom.grid.innerHTML = '';
    for (let i = 0; i < SIZE * SIZE; i += 1) {
      const b = document.createElement('button');
      b.className = 'tile';
      b.type = 'button';
      b.dataset.index = String(i);
      dom.grid.appendChild(b);
    }
  }
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const tile = dom.grid.children[i];
    const letter = game.tiles[i].letter;
    tile.textContent = letter;
    const inPath = game.path.indexOf(i);
    tile.classList.toggle('in-path', inPath >= 0);
    tile.classList.toggle('thread', game.thread.includes(i));
    tile.classList.toggle('hint', hintPath.includes(i));
    tile.classList.toggle('fresh', game.tiles[i].fresh);
    tile.style.setProperty('--order', String(inPath >= 0 ? inPath + 1 : 0));
    if (inPath >= 0) tile.style.setProperty('--thread', tileColor(inPath));
  }

  // Woven-words log.
  const items = game.words.slice(-8).reverse();
  dom.wordList.innerHTML = items
    .map((w) => `<li><b>${w.word.toUpperCase()}</b><span>+${w.points}${w.combo ? ' ×2' : ''}</span></li>`)
    .join('') || '<li class="empty">No words yet — trace 3+ letters.</li>';

  // Overlays: title and game over.
  if (game.screen === SCREEN_TITLE) {
    dom.overlay.className = 'overlay show';
    dom.overlay.innerHTML = `
      <div class="panel">
        <h2>How to play</h2>
        <p><b>Trace</b> a word through touching letters — up, down, sideways or diagonal. No tile twice.</p>
        <p><b>Weave it</b> to score: a 3-letter word is 9 points, a 6-letter word is 46. Woven letters are replaced by fresh ones falling in.</p>
        <p><b>The twist — the thread:</b> every word you weave leaves a coloured thread on the board. Weave your next word <b>through the thread</b> and its points double. Chain the thread, don't let it go cold.</p>
        <p><b>90 seconds.</b> Reach ${TARGET_SCORE} points to finish the tapestry. Shuffle (3×) and Hint are there when the board dries up.</p>
        <p class="keys">Click tiles to trace · Enter to weave · Esc to clear · S to shuffle · H for a hint</p>
        <button id="startBtn" class="primary big">Start weaving ▶</button>
      </div>`;
    const start = document.getElementById('startBtn');
    if (start) start.addEventListener('click', () => game.start());
  } else if (game.screen === SCREEN_OVER) {
    const best = game.words.slice().sort((a, b) => b.points - a.points)[0];
    dom.overlay.className = 'overlay show';
    dom.overlay.innerHTML = `
      <div class="panel">
        <h2>Time's up!</h2>
        <p class="final-score">${game.score} points</p>
        <p class="rank">Rank: <b>${rankFor(game.score)}</b> ${game.score >= TARGET_SCORE ? '— tapestry finished! 🎉' : `— ${TARGET_SCORE - game.score} short of the tapestry.`}</p>
        <p>${game.words.length} words woven · best: <b>${best ? `${best.word.toUpperCase()} (+${best.points})` : '—'}</b></p>
        <p class="keys">Your thread is waiting — play again and chase the combo.</p>
        <button id="againBtn" class="primary big">Weave again ↻</button>
      </div>`;
    const again = document.getElementById('againBtn');
    if (again) again.addEventListener('click', () => game.start());
  } else {
    dom.overlay.className = 'overlay';
    dom.overlay.innerHTML = '';
  }
}
