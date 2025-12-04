// script.js

// Game configuration
const ROWS = 4;
const COLS = 8;
const TOTAL_CARDS = ROWS * COLS; // 32
const SYMBOLS = ['A', 'B', 'C', 'D']; // 4 symbols
const REPEAT_PER_SYMBOL = TOTAL_CARDS / SYMBOLS.length; // 8

// DOM refs
const boardEl = document.getElementById('board');
const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const movesEl = document.getElementById('moves');
const player1El = document.getElementById('player1');
const player2El = document.getElementById('player2');
const restartBtn = document.getElementById('restart');
const messageEl = document.getElementById('message');
const messageTextEl = document.getElementById('message-text');
const messageRestart = document.getElementById('message-restart');

let deck = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let scores = [0, 0];
let currentPlayer = 0; // 0 => player1, 1 => player2
let moves = 0;
let matchedCount = 0;

function buildDeck() {
  const arr = [];
  for (const s of SYMBOLS) {
    for (let i = 0; i < REPEAT_PER_SYMBOL; i++) {
      arr.push(s);
    }
  }
  return shuffleArray(arr);
}

function shuffleArray(a) {
  // Fisher-Yates
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function createCard(symbol, idx) {
  const card = document.createElement('button');
  card.className = 'card';
  card.setAttribute('data-symbol', symbol);
  card.setAttribute('aria-label', 'Hidden card');
  card.dataset.index = idx;

  card.innerHTML = `
    <div class="card-inner">
      <div class="card-face card-front">?</div>
      <div class="card-face card-back">${symbol}</div>
    </div>
  `;

  card.addEventListener('click', onCardClick);
  return card;
}

function renderBoard() {
  boardEl.innerHTML = '';
  deck.forEach((sym, i) => boardEl.appendChild(createCard(sym, i)));
  // Set grid columns based on COLS (CSS already handles 8; responsive reduces to 4 at small widths)
}

function resetState() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function setActivePlayerUI() {
  if (currentPlayer === 0) {
    player1El.classList.add('active');
    player2El.classList.remove('active');
  } else {
    player2El.classList.add('active');
    player1El.classList.remove('active');
  }
}

function updateUI() {
  score1El.textContent = scores[0];
  score2El.textContent = scores[1];
  movesEl.textContent = moves;
  setActivePlayerUI();
}

function onCardClick(e) {
  const clicked = e.currentTarget;
  if (lockBoard) return;
  if (clicked === firstCard) return; // clicking same card

  // If already matched, don't allow click
  if (clicked.classList.contains('matched')) return;

  // flip it
  clicked.classList.add('is-flipped');

  if (!firstCard) {
    firstCard = clicked;
    return;
  }

  secondCard = clicked;
  lockBoard = true;
  moves++;
  updateUI();

  // check match
  const s1 = firstCard.getAttribute('data-symbol');
  const s2 = secondCard.getAttribute('data-symbol');

  if (s1 === s2) {
    // match
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    scores[currentPlayer] += 1;
    matchedCount += 2;
    // small delay then reset flip variables, keep them face-up
    setTimeout(() => {
      firstCard.setAttribute('aria-label', `Matched ${s1}`);
      secondCard.setAttribute('aria-label', `Matched ${s2}`);
      resetState();
      updateUI();
      checkEndGame();
    }, 300);
  } else {
    // not a match — flip back after 1 second and switch player
    setTimeout(() => {
      firstCard.classList.remove('is-flipped');
      secondCard.classList.remove('is-flipped');
      resetState();
      currentPlayer = 1 - currentPlayer; // switch turn
      updateUI();
    }, 1000);
  }
}

function checkEndGame() {
  if (matchedCount >= TOTAL_CARDS) {
    // game over
    let text;
    if (scores[0] > scores[1]) {
      text = `Player 1 wins! ${scores[0]} — ${scores[1]}`;
    } else if (scores[1] > scores[0]) {
      text = `Player 2 wins! ${scores[1]} — ${scores[0]}`;
    } else {
      text = `It's a tie! ${scores[0]} — ${scores[1]}`;
    }
    showMessage(text);
  } else {
    // same player goes again only if matched earlier; update UI already called
    updateUI();
  }
}

function showMessage(text) {
  messageTextEl.textContent = text;
  messageEl.classList.remove('hidden');
}

function hideMessage() {
  messageEl.classList.add('hidden');
}

function initGame() {
  deck = buildDeck();
  matchedCount = 0;
  scores = [0, 0];
  currentPlayer = 0;
  moves = 0;
  resetState();
  renderBoard();
  updateUI();
  hideMessage();
}

// Controls
restartBtn.addEventListener('click', initGame);
messageRestart.addEventListener('click', () => {
  initGame();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// initialize
initGame();
