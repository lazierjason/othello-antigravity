// script.js
const boardDiv = document.getElementById("board");
const messageDiv = document.getElementById("message");
const scoreDiv = document.getElementById("score");
const resetButton = document.getElementById("resetButton");
const difficultySelect = document.getElementById("difficulty");
const AI_PLAYER = -1; // White is AI
let aiDepth = parseInt(difficultySelect.value);

//const game = new Othello(); // REMOVE THIS LINE

function createBoard() {
    boardDiv.innerHTML = ""; // Clear the board
    for (let row = 0; row < game.boardSize; row++) {
        for (let col = 0; col < game.boardSize; col++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.addEventListener("click", handleClick);
            boardDiv.appendChild(cell);
        }
    }
    updateBoard();
}

function updateBoard() {
    const cells = document.querySelectorAll(".cell");
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const piece = game.board[row][col];
        cell.innerHTML = ""; // Clear the cell
        cell.classList.remove("valid");
        if (piece === 1) {
            const pieceDiv = document.createElement("div");
            pieceDiv.classList.add("piece", "black");
            cell.appendChild(pieceDiv);
        } else if (piece === -1) {
            const pieceDiv = document.createElement("div");
            pieceDiv.classList.add("piece", "white");
            cell.appendChild(pieceDiv);
        }
        if (game.isValidMove(row, col)) {
            cell.classList.add("valid");
        }
    });
    messageDiv.textContent = `${game.currentPlayer === 1 ? "Black" : "White"}'s Turn`;
    updateScore();
}
function updateScore() {
    const score = game.getScore();
    scoreDiv.textContent = `Black: ${score.black}, White: ${score.white}`;
}

function handleClick(event) {
    if (game.currentPlayer === AI_PLAYER) return;

    const cell = event.target;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    if (game.placePiece(row, col)) {
        updateBoard();
        setTimeout(handleNextTurn, 100);
    }
}

function handleNextTurn() {
    if (game.isGameOver()) {
        gameOver();
        return;
    }

    if (!game.hasValidMoves()) {
        alert(`${game.currentPlayer === 1 ? "Black" : "White"} has no valid moves. Passing turn.`);
        game.switchPlayer();
        updateBoard();
        setTimeout(handleNextTurn, 100);
        return;
    }

    if (game.currentPlayer === AI_PLAYER) {
        setTimeout(makeAIMove, 500);
    }
}

function makeAIMove() {
    // Minimax AI: Use selected depth
    const bestMove = game.getBestMove(aiDepth);

    if (bestMove) {
        const [row, col] = bestMove;
        game.placePiece(row, col);
        updateBoard();
        setTimeout(handleNextTurn, 100);
    } else {
        // Should be handled by handleNextTurn, but just in case
        console.log("AI has no moves (unexpected in makeAIMove)");
        setTimeout(handleNextTurn, 100);
    }
}

function gameOver() {
    const score = game.getScore();
    if (score.black > score.white) {
        messageDiv.textContent = `Game Over: Black Wins!`;
    } else if (score.white > score.black) {
        messageDiv.textContent = `Game Over: White Wins!`;
    } else {
        messageDiv.textContent = `Game Over: Tie!`;
    }
    boardDiv.querySelectorAll(".cell").forEach(cell => cell.removeEventListener("click", handleClick))
}

function resetGame() {
    game.board = game.createBoard();
    game.currentPlayer = 1;
    createBoard();
}

resetButton.addEventListener("click", resetGame);
difficultySelect.addEventListener("change", (e) => {
    aiDepth = parseInt(e.target.value);
    resetGame();
});

createBoard();
