const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('currentPlayer');
const turnIndicator = document.getElementById('turnIndicator');
const resultModal = document.getElementById('resultModal');
const resultMessage = document.getElementById('resultMessage');
const menuScreen = document.getElementById('menu');
const gameScreen = document.getElementById('game');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = false;
let gameMode = 'friend'; // 'friend' or 'computer'
let aiPlayer = 'O';
let humanPlayer = 'X';

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function startGame(mode) {
    gameMode = mode;
    gameActive = true;
    currentPlayer = 'X';
    board = ['', '', '', '', '', '', '', '', ''];
    statusDisplay.innerText = currentPlayer;
    turnIndicator.style.display = 'block';
    
    cells.forEach(cell => {
        cell.innerHTML = '';
        cell.classList.remove('x', 'o', 'taken');
    });

    menuScreen.classList.remove('active');
    menuScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    gameScreen.classList.add('active');
    
    // Slight delay for animation smoothness
    setTimeout(() => {
        menuScreen.style.display = 'none';
    }, 300);
}

function showMenu() {
    gameActive = false;
    gameScreen.classList.remove('active');
    gameScreen.classList.add('hidden');
    menuScreen.style.display = 'block';
    
    // Force reflow
    void menuScreen.offsetWidth;
    
    menuScreen.classList.remove('hidden');
    menuScreen.classList.add('active');
}

function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !gameActive) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
    
    if (gameActive && gameMode === 'computer' && currentPlayer === aiPlayer) {
        // Disable board while computer thinks
        boardElement.style.pointerEvents = 'none';
        
        // Artificial delay for realism
        setTimeout(() => {
            const bestMoveIndex = minimax(board, aiPlayer).index;
            const aiCell = document.querySelector(`.cell[data-index='${bestMoveIndex}']`);
            handleCellPlayed(aiCell, bestMoveIndex);
            handleResultValidation();
            boardElement.style.pointerEvents = 'auto';
        }, 500);
    }
}

function handleCellPlayed(clickedCell, clickedCellIndex) {
    board[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = `<span>${currentPlayer}</span>`;
    clickedCell.classList.add(currentPlayer.toLowerCase(), 'taken');
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = board[winCondition[0]];
        let b = board[winCondition[1]];
        let c = board[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        endGame(false);
        return;
    }

    let roundDraw = !board.includes("");
    if (roundDraw) {
        endGame(true);
        return;
    }

    handlePlayerChange();
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusDisplay.innerText = currentPlayer;
}

function endGame(draw) {
    gameActive = false;
    if (draw) {
        resultMessage.innerText = "It's a Draw!";
    } else {
        resultMessage.innerText = `Player ${currentPlayer} Wins!`;
    }
    resultModal.classList.remove('hidden');
}

function resetGame() {
    resultModal.classList.add('hidden');
    startGame(gameMode);
}

function closeModal() {
    resultModal.classList.add('hidden');
}

// Minimax Algorithm
function minimax(newBoard, player) {
    const availSpots = newBoard.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);

    if (checkWin(newBoard, humanPlayer)) {
        return { score: -10 };
    } else if (checkWin(newBoard, aiPlayer)) {
        return { score: 10 };
    } else if (availSpots.length === 0) {
        return { score: 0 };
    }

    const moves = [];

    for (let i = 0; i < availSpots.length; i++) {
        const move = {};
        move.index = availSpots[i];
        newBoard[availSpots[i]] = player;

        if (player === aiPlayer) {
            const result = minimax(newBoard, humanPlayer);
            move.score = result.score;
        } else {
            const result = minimax(newBoard, aiPlayer);
            move.score = result.score;
        }

        newBoard[availSpots[i]] = '';
        moves.push(move);
    }

    let bestMove;
    if (player === aiPlayer) {
        let bestScore = -10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = 10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }

    return moves[bestMove];
}

function checkWin(board, player) {
    return winningConditions.some(condition => {
        return condition.every(index => {
            return board[index] === player;
        });
    });
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
