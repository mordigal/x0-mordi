const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

class TicTacToeGame {
  constructor() {
    this.board = Array(9).fill(null);
    this.turn = 'X';
  }

  makeMove(cellIndex) {
    if (
      !Number.isInteger(cellIndex) ||
      cellIndex < 0 ||
      cellIndex > 8 ||
      this.board[cellIndex] !== null
    ) {
      return { valid: false, symbol: null, winner: null, isDraw: false, board: [...this.board] };
    }

    const symbol = this.turn;
    this.board[cellIndex] = symbol;

    const winner = this._checkWinner();
    const isDraw = !winner && this.board.every(Boolean);

    if (!winner && !isDraw) {
      this.turn = this.turn === 'X' ? 'O' : 'X';
    }

    return { valid: true, symbol, winner, isDraw, board: [...this.board] };
  }

  getState() {
    return { board: this.board, turn: this.turn };
  }

  _checkWinner() {
    for (const [a, b, c] of WINNING_LINES) {
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return this.board[a];
      }
    }
    return null;
  }
}

module.exports = TicTacToeGame;
