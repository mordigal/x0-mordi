const socket = io();

const statusEl     = document.getElementById('status');
const findGameBtn  = document.getElementById('find-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const cells        = document.querySelectorAll('.cell');

const NAMES = { X: 'Mordi', O: 'O' };
const WINS  = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

let mySymbol = null;
let roomId   = null;
let myTurn   = false;
let board    = Array(9).fill(null);

// ── Helpers ───────────────────────────────────────────────────

function setStatus(msg, state = '') {
  statusEl.textContent  = msg;
  statusEl.dataset.state = state;
}

function setLoading(btn, on) {
  btn.disabled = on;
  btn.classList.toggle('loading', on);
}

function renderCell(index, symbol) {
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol.toLowerCase());
}

function setBoard(enabled) {
  cells.forEach((cell, i) => {
    cell.disabled = !enabled || board[i] !== null;
  });
}

function findWinLine(winner) {
  return WINS.find(([a, b, c]) =>
    board[a] === winner && board[b] === winner && board[c] === winner
  );
}

function resetBoard() {
  board  = Array(9).fill(null);
  myTurn = false;
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className   = 'cell';
    cell.disabled    = true;
  });
}

// Returns the CSS data-state value for the current turn.
function turnState() {
  const active = myTurn ? mySymbol : (mySymbol === 'X' ? 'O' : 'X');
  return `turn-${active.toLowerCase()}-${myTurn ? 'mine' : 'opp'}`;
}

function seekGame(btn) {
  resetBoard();
  setLoading(btn, true);
  setStatus('Searching for opponent...');
  socket.emit('find-game');
}

// ── UI events ────────────────────────────────────────────────

findGameBtn.addEventListener('click',  () => seekGame(findGameBtn));
playAgainBtn.addEventListener('click', () => seekGame(playAgainBtn));

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    const index = +cell.dataset.index;
    if (!myTurn || board[index] !== null) return;
    socket.emit('make-move', { index, roomId });
  });
});

// ── Socket events ─────────────────────────────────────────────

socket.on('waiting', () => {
  setStatus('Waiting for another player...');
});

socket.on('game-start', ({ symbol, roomId: rid }) => {
  mySymbol = symbol;
  roomId   = rid;

  // Clear loading state from whichever button was used, then hide both.
  setLoading(findGameBtn,  false);
  setLoading(playAgainBtn, false);
  findGameBtn.hidden  = true;
  playAgainBtn.hidden = true;

  resetBoard();
  myTurn = mySymbol === 'X';
  setBoard(myTurn);
  setStatus(myTurn ? `Your turn (${NAMES[mySymbol]})` : "Opponent's turn", turnState());
});

socket.on('move-made', ({ index, symbol, board: newBoard }) => {
  board = newBoard;
  renderCell(index, symbol);
  myTurn = symbol !== mySymbol;
  setBoard(myTurn);
  setStatus(myTurn ? `Your turn (${NAMES[mySymbol]})` : "Opponent's turn", turnState());
});

socket.on('game-over', ({ winner, isDraw, board: finalBoard }) => {
  board  = finalBoard;
  myTurn = false;
  setBoard(false);

  if (isDraw) {
    setStatus("It's a draw!");
  } else {
    const line = findWinLine(winner);
    if (line) line.forEach(i => cells[i].classList.add('win'));
    setStatus(winner === mySymbol ? `${NAMES[mySymbol]} wins!` : 'You lose!');
  }

  playAgainBtn.hidden = false;
});

socket.on('opponent-left', () => {
  myTurn = false;
  setBoard(false);
  setStatus('Opponent disconnected.');
  playAgainBtn.hidden = false;
});
