class Othello {
  constructor(boardSize = 8) {
    this.boardSize = boardSize;
    this.board = this.createBoard();
    this.currentPlayer = 1; // 1 for black, -1 for white
    this.directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];
  }

  createBoard() {
    const board = Array.from({ length: this.boardSize }, () => Array(this.boardSize).fill(0));
    // Initialize the starting pieces
    const mid = Math.floor(this.boardSize / 2);
    board[mid - 1][mid - 1] = 1;
    board[mid][mid] = 1;
    board[mid - 1][mid] = -1;
    board[mid][mid - 1] = -1;
    return board;
  }

  isValidMove(row, col) {
    if (row < 0 || row >= this.boardSize || col < 0 || col >= this.boardSize) {
      return false; // Out of bounds
    }
    if (this.board[row][col] !== 0) {
      return false; // Cell is already occupied
    }

    return this.canFlip(row, col).length > 0;
  }

  canFlip(row, col) {
    const flips = [];
    for (const [dr, dc] of this.directions) {
      const lineFlips = this.checkDirection(row, col, dr, dc);
      flips.push(...lineFlips);
    }
    return flips;
  }

  checkDirection(row, col, dr, dc) {
    const flips = [];
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize) {
      if (this.board[r][c] === -this.currentPlayer) {
        flips.push([r, c]);
        r += dr;
        c += dc;
      } else if (this.board[r][c] === this.currentPlayer) {
        return flips;
      } else {
        return [];
      }
    }
    return [];
  }

  placePiece(row, col) {
    if (!this.isValidMove(row, col)) {
      return false; // Invalid move
    }

    this.board[row][col] = this.currentPlayer;
    const flips = this.canFlip(row, col);
    for (const [r, c] of flips) {
      this.board[r][c] = this.currentPlayer;
    }
    this.switchPlayer();
    return true;
  }

  switchPlayer() {
    this.currentPlayer *= -1;
  }

  getScore() {
    let black = 0;
    let white = 0;
    for (let r = 0; r < this.boardSize; r++) {
      for (let c = 0; c < this.boardSize; c++) {
        if (this.board[r][c] == 1) black++;
        if (this.board[r][c] == -1) white++;
      }
    }
    return { black, white };
  }

  isGameOver() {
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        if (this.isValidMove(row, col)) {
          return false;
        }
      }
    }
    this.switchPlayer();
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        if (this.isValidMove(row, col)) {
          this.switchPlayer();
          return false;
        }
      }
    }
    this.switchPlayer();
    return true;
  }

  printBoard() {
    for (let row of this.board) {
      console.log(row.map(cell => {
        if (cell === 1) return "B";
        if (cell === -1) return "W";
        return ".";
      }).join(" "));
    }
  }

  hasValidMoves() {
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        if (this.isValidMove(row, col)) {
          return true;
        }
      }
    }
    return false;
  }

  getValidMoves() {
    const moves = [];
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        if (this.isValidMove(row, col)) {
          moves.push([row, col]);
        }
      }
    }
    return moves;
  }

  clone() {
    const newGame = new Othello(this.boardSize);
    newGame.board = this.board.map(row => [...row]);
    newGame.currentPlayer = this.currentPlayer;
    return newGame;
  }

  evaluate() {
    let score = 0;
    // Corner weights
    const corners = [
      [0, 0], [0, this.boardSize - 1],
      [this.boardSize - 1, 0], [this.boardSize - 1, this.boardSize - 1]
    ];

    for (const [r, c] of corners) {
      if (this.board[r][c] === -1) score += 100; // AI (White)
      else if (this.board[r][c] === 1) score -= 100; // Human (Black)
    }

    // Piece count
    const { black, white } = this.getScore();
    score += (white - black);

    return score;
  }

  getBestMove(depth) {
    let bestScore = -Infinity;
    let bestMove = null;
    const moves = this.getValidMoves();

    for (const [r, c] of moves) {
      const gameClone = this.clone();
      gameClone.placePiece(r, c);
      const score = this.minimax(gameClone, depth - 1, -Infinity, Infinity, false);
      if (score > bestScore) {
        bestScore = score;
        bestMove = [r, c];
      }
    }
    return bestMove;
  }

  minimax(game, depth, alpha, beta, maximizingPlayer) {
    if (depth === 0 || game.isGameOver()) {
      return game.evaluate();
    }

    const moves = game.getValidMoves();

    if (moves.length === 0) {
      // Pass turn
      const gameClone = game.clone();
      gameClone.switchPlayer();
      return this.minimax(gameClone, depth, alpha, beta, !maximizingPlayer);
    }

    if (maximizingPlayer) {
      let maxEval = -Infinity;
      for (const [r, c] of moves) {
        const gameClone = game.clone();
        gameClone.placePiece(r, c);
        const evalScore = this.minimax(gameClone, depth - 1, alpha, beta, false);
        maxEval = Math.max(maxEval, evalScore);
        alpha = Math.max(alpha, evalScore);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const [r, c] of moves) {
        const gameClone = game.clone();
        gameClone.placePiece(r, c);
        const evalScore = this.minimax(gameClone, depth - 1, alpha, beta, true);
        minEval = Math.min(minEval, evalScore);
        beta = Math.min(beta, evalScore);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }
}

// Example Usage:
const game = new Othello();
game.printBoard();
console.log(`Current player: ${game.currentPlayer === 1 ? "Black" : "White"}`)
console.log(`Game Over?: ${game.isGameOver()}`)

// Example move (0,2)
console.log("Placing a move at (0,2):")
game.placePiece(0, 2);
game.printBoard();
console.log(`Current player: ${game.currentPlayer === 1 ? "Black" : "White"}`)
console.log(game.getScore());
console.log(`Game Over?: ${game.isGameOver()}`)
