const cells = document.querySelectorAll(".cell");

const statusText = document.getElementById("status");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");

const labelX = document.getElementById("labelX");
const labelO = document.getElementById("labelO");

const playerXCard = document.getElementById("playerX");
const playerOCard = document.getElementById("playerO");

const pvpBtn = document.getElementById("pvpBtn");
const computerBtn = document.getElementById("computerBtn");

const difficultyBox = document.getElementById("difficultyBox");
const difficulty = document.getElementById("difficulty");

const nameXInput = document.getElementById("nameX");
const nameOInput = document.getElementById("nameO");

const applyNamesBtn = document.getElementById("applyNamesBtn");

const restartBtn = document.getElementById("restartBtn");
const resetBtn = document.getElementById("resetBtn");

const soundToggle = document.getElementById("soundToggle");
const themeBtn = document.getElementById("themeBtn");

const viewSize = document.getElementById("viewSize");

const confettiContainer = document.getElementById("confettiContainer");

let board = ["", "", "", "", "", "", "", "", ""];

let currentPlayer = "X";
let gameActive = true;
let gameMode = "pvp";

let playerXName = "Player 1";
let playerOName = "Player 2";

let scores = {
    X: 0,
    O: 0
};

let restartTimer = null;
let computerTimer = null;

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// VIEW SIZE

viewSize.addEventListener("change", () => {

    document.body.classList.remove("phone-view", "full-view");

    document.body.classList.add(
        viewSize.value === "phone" ? "phone-view" : "full-view"
    );

    localStorage.setItem("gameViewSize", viewSize.value);

});

const savedView = localStorage.getItem("gameViewSize");

if (savedView === "full" || savedView === "phone") {
    viewSize.value = savedView;
    document.body.classList.add(savedView + "-view");
}

// SOUND

function playTone(frequency, duration = 0.15, type = "sine", delay = 0) {

    if (!soundToggle.checked) return;

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        const audio = new AudioContextClass();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        const startTime = audio.currentTime + delay;

        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);

        oscillator.onended = () => audio.close();

    } catch (error) {
        console.log("Sound is not supported.");
    }
}

function playMoveSound(player) {
    playTone(player === "X" ? 500 : 700, 0.12);
}

function playWinSound() {
    playTone(523, 0.25, "sine", 0);
    playTone(659, 0.25, "sine", 0.2);
    playTone(784, 0.35, "sine", 0.4);
    playTone(1046, 0.45, "sine", 0.65);
}

function playDrawSound() {
    playTone(300, 0.2, "triangle", 0);
    playTone(250, 0.3, "triangle", 0.2);
}

// PLAYER NAMES

function getPlayerName(player) {

    if (player === "X") return playerXName;

    if (gameMode === "computer") return "Computer";

    return playerOName;
}

function applyNames() {

    playerXName = nameXInput.value.trim() || "Player 1";
    playerOName = nameOInput.value.trim() || "Player 2";

    updateLabels();
    restartGame();
}

function updateLabels() {

    labelX.textContent = playerXName + " (X)";

    labelO.textContent = gameMode === "computer"
        ? "Computer (O)"
        : playerOName + " (O)";

    updateTurn();
}

applyNamesBtn.addEventListener("click", applyNames);

// SCOREBOARD

function updateScores() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
}

function updateTurn() {

    statusText.textContent = getPlayerName(currentPlayer) + "'s Turn";

    playerXCard.classList.toggle("active", currentPlayer === "X");
    playerOCard.classList.toggle("active", currentPlayer === "O");
}

// GAME MODE

pvpBtn.addEventListener("click", () => {

    clearTimeout(computerTimer);

    gameMode = "pvp";

    pvpBtn.classList.add("active");
    computerBtn.classList.remove("active");

    difficultyBox.style.display = "none";

    updateLabels();
    restartGame();
});

computerBtn.addEventListener("click", () => {

    gameMode = "computer";

    computerBtn.classList.add("active");
    pvpBtn.classList.remove("active");

    difficultyBox.style.display = "flex";

    updateLabels();
    restartGame();
});

// GAME MOVES

cells.forEach(cell => {

    cell.addEventListener("click", () => {

        const index = Number(cell.dataset.index);

        if (!gameActive || board[index] !== "") return;

        if (gameMode === "computer" && currentPlayer === "O") return;

        makeMove(index, currentPlayer);

        if (gameActive && gameMode === "computer" && currentPlayer === "O") {

            computerTimer = setTimeout(computerMove, 500);

        }
    });
});

function makeMove(index, player) {

    if (!gameActive || board[index] !== "") return;

    board[index] = player;

    const cell = cells[index];

    cell.textContent = player;
    cell.classList.add(player.toLowerCase());
    cell.disabled = true;

    playMoveSound(player);

    const winningCombination = checkWinner();

    if (winningCombination) {

        gameActive = false;

        winningCombination.forEach(index => {
            cells[index].classList.add("winner");
        });

        scores[player]++;

        updateScores();

        statusText.textContent = getPlayerName(player) + " Wins! 🏆";

        playWinSound();
        launchConfetti();

        updateTurn();

        return;
    }

    if (board.every(value => value !== "")) {

        gameActive = false;

        statusText.textContent = "It's a Draw! 🤝";

        playDrawSound();

        clearTimeout(restartTimer);

        restartTimer = setTimeout(() => {

            restartGame();

            statusText.textContent = "New Round! Player X Starts";

        }, 2000);

        return;
    }

    currentPlayer = player === "X" ? "O" : "X";

    updateTurn();
}

// WINNER CHECK

function checkWinner() {

    for (const combination of winningCombinations) {

        const [a, b, c] = combination;

        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return combination;
        }
    }

    return null;
}

// COMPUTER AI

function computerMove() {

    if (!gameActive || gameMode !== "computer") return;

    let index;
    const level = difficulty.value;

    if (level === "easy") {

        index = randomMove();

    } else {

        index = findBestMove("O");

        if (index === -1) index = findBestMove("X");

        if (index === -1 && level === "hard" && board[4] === "") {
            index = 4;
        }

        if (index === -1) index = randomMove();
    }

    if (index !== -1) {
        makeMove(index, "O");
    }
}

function findBestMove(player) {

    for (const combination of winningCombinations) {

        const values = combination.map(index => board[index]);

        const playerCount = values.filter(value => value === player).length;
        const emptyCount = values.filter(value => value === "").length;

        if (playerCount === 2 && emptyCount === 1) {
            return combination.find(index => board[index] === "");
        }
    }

    return -1;
}

function randomMove() {

    const availableMoves = board
        .map((value, index) => value === "" ? index : -1)
        .filter(index => index !== -1);

    if (availableMoves.length === 0) return -1;

    return availableMoves[
        Math.floor(Math.random() * availableMoves.length)
    ];
}

// CONFETTI

function launchConfetti() {

    confettiContainer.innerHTML = "";

    const colors = ["#00e5ff", "#ff4da6", "#a855f7", "#ffdb4d", "#4dff88"];

    for (let i = 0; i < 90; i++) {

        const piece = document.createElement("div");

        piece.className = "confetti";
        piece.style.left = Math.random() * 100 + "%";

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDuration = (2 + Math.random() * 3) + "s";
        piece.style.animationDelay = Math.random() * 0.8 + "s";

        confettiContainer.appendChild(piece);
    }

    setTimeout(() => {
        confettiContainer.innerHTML = "";
    }, 6000);
}

// RESTART GAME

function restartGame() {

    clearTimeout(restartTimer);
    clearTimeout(computerTimer);

    board = ["", "", "", "", "", "", "", "", ""];

    currentPlayer = "X";
    gameActive = true;

    cells.forEach(cell => {

        cell.textContent = "";
        cell.disabled = false;

        cell.classList.remove("x", "o", "winner");
    });

    confettiContainer.innerHTML = "";

    statusText.textContent = getPlayerName("X") + "'s Turn";

    updateTurn();
}

restartBtn.addEventListener("click", restartGame);

// RESET SCORE

resetBtn.addEventListener("click", () => {

    scores.X = 0;
    scores.O = 0;

    updateScores();
    restartGame();

    statusText.textContent = "Scores Reset! New Game Started";
});

// LIGHT AND DARK MODE

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    const isLight = document.body.classList.contains("light-mode");

    themeBtn.textContent = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";

    localStorage.setItem("ticTacToeTheme", isLight ? "light" : "dark");
});

if (localStorage.getItem("ticTacToeTheme") === "light") {

    document.body.classList.add("light-mode");
    themeBtn.textContent = "🌙 Dark Mode";
}

// INITIAL SETUP

difficultyBox.style.display = "none";

updateLabels();
updateScores();
updateTurn();