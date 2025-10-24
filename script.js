// Éléments DOM
const gameSetup = document.querySelector('.game-setup');
const gameBoard = document.querySelector('.game-board');
const resultModal = document.querySelector('.result-modal');
const startGameBtn = document.getElementById('start-game');
const restartGameBtn = document.getElementById('restart-game');
const backToMenuBtn = document.getElementById('back-to-menu');
const playAgainBtn = document.getElementById('play-again');
const returnMenuBtn = document.getElementById('return-menu');
const modeButtons = document.querySelectorAll('.mode-btn');
const levelButtons = document.querySelectorAll('.level-btn');
const symbolButtons = document.querySelectorAll('.symbol-btn');
const cells = document.querySelectorAll('.cell');
const playerTurn = document.getElementById('player-turn');
const scoreX = document.getElementById('score-x');
const scoreO = document.getElementById('score-o');
const scoreDraw = document.getElementById('score-draw');
const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');

// Éléments audio
const startSound = document.getElementById('start-sound');
const xSound = document.getElementById('x-sound');
const oSound = document.getElementById('o-sound');
const nullSound = document.getElementById('null-sound');
const winSound = document.getElementById('win-sound');

// Variables du jeu
let gameMode = 'pvp'; // 'pvp' ou 'pvc'
let difficulty = 'easy'; // 'easy', 'medium', 'hard'
let playerSymbol = 'X'; // 'X' ou 'O'
let currentPlayer = 'X';
let gameActive = true;
let gameState = ['', '', '', '', '', '', '', '', ''];
let scores = { X: 0, O: 0, draw: 0 };
let isComputerTurn = false;

// Conditions de victoire
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Lignes
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colonnes
    [0, 4, 8], [2, 4, 6]             // Diagonales
];

// Initialisation des événements
function initEvents() {
    // Mode de jeu
    modeButtons.forEach(button => {
        button.addEventListener('click', () => {
            modeButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            gameMode = button.id;
        });
    });
    
    // Niveau de difficulté
    levelButtons.forEach(button => {
        button.addEventListener('click', () => {
            levelButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            difficulty = button.id;
        });
    });
    
    // Sélection du symbole
    symbolButtons.forEach(button => {
        button.addEventListener('click', () => {
            symbolButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            playerSymbol = button.textContent;
        });
    });
    
    // Bouton de démarrage
    startGameBtn.addEventListener('click', startGame);
    
    // Boutons de contrôle
    restartGameBtn.addEventListener('click', restartGame);
    backToMenuBtn.addEventListener('click', backToMenu);
    playAgainBtn.addEventListener('click', playAgain);
    returnMenuBtn.addEventListener('click', backToMenu);
    
    // Cellules du plateau
    cells.forEach(cell => {
        cell.addEventListener('click', () => cellClicked(cell));
    });
}

// Démarrer le jeu
function startGame() {
    startSound.play();
    gameSetup.classList.add('hidden');
    gameBoard.classList.remove('hidden');
    resetGame();
}

// Redémarrer le jeu
function restartGame() {
    resetGame();
}

// Retour au menu
function backToMenu() {
    gameBoard.classList.add('hidden');
    resultModal.classList.add('hidden');
    gameSetup.classList.remove('hidden');
    resetScores();
}

// Rejouer
function playAgain() {
    resultModal.classList.add('hidden');
    resetGame();
}

// Réinitialiser le jeu
function resetGame() {
    gameState = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = 'X';
    playerTurn.textContent = currentPlayer;
    
    cells.forEach(cell => {
        cell.classList.remove('x', 'o', 'win');
        cell.textContent = '';
    });
    
    // Si c'est le tour de l'ordinateur et que le joueur a choisi O
    if (gameMode === 'pvc' && playerSymbol === 'O' && !isComputerTurn) {
        isComputerTurn = true;
        setTimeout(computerMove, 500);
    } else {
        isComputerTurn = false;
    }
}

// Réinitialiser les scores
function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreDisplay();
}

// Mettre à jour l'affichage des scores
function updateScoreDisplay() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraw.textContent = scores.draw;
}

// Gestion du clic sur une cellule
function cellClicked(cell) {
    const cellIndex = parseInt(cell.getAttribute('data-index'));
    
    // Vérifier si la cellule est déjà prise ou si le jeu n'est pas actif
    if (gameState[cellIndex] !== '' || !gameActive) return;
    
    // Si c'est le tour de l'ordinateur en mode PVC, ignorer le clic
    if (gameMode === 'pvc' && isComputerTurn) return;
    
    // Mettre à jour l'état du jeu
    gameState[cellIndex] = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
    
    // Jouer le son correspondant
    if (currentPlayer === 'X') {
        xSound.play();
    } else {
        oSound.play();
    }
    
    // Vérifier s'il y a un gagnant ou une égalité
    if (checkWinner()) {
        handleWin();
        return;
    } else if (checkDraw()) {
        handleDraw();
        return;
    }
    
    // Changer de joueur
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    playerTurn.textContent = currentPlayer;
    
    // Si c'est le tour de l'ordinateur
    if (gameMode === 'pvc' && currentPlayer !== playerSymbol) {
        isComputerTurn = true;
        setTimeout(computerMove, 500);
    }
}

// Mouvement de l'ordinateur
function computerMove() {
    if (!gameActive) return;
    
    let moveIndex;
    
    // Stratégie selon le niveau de difficulté
    switch (difficulty) {
        case 'easy':
            moveIndex = getRandomMove();
            break;
        case 'medium':
            moveIndex = getMediumMove();
            break;
        case 'hard':
            moveIndex = getHardMove();
            break;
        default:
            moveIndex = getRandomMove();
    }
    
    // Mettre à jour l'état du jeu
    gameState[moveIndex] = currentPlayer;
    const cell = cells[moveIndex];
    cell.classList.add(currentPlayer.toLowerCase());
    
    // Jouer le son correspondant
    if (currentPlayer === 'X') {
        xSound.play();
    } else {
        oSound.play();
    }
    
    // Vérifier s'il y a un gagnant ou une égalité
    if (checkWinner()) {
        handleWin();
        return;
    } else if (checkDraw()) {
        handleDraw();
        return;
    }
    
    // Changer de joueur
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    playerTurn.textContent = currentPlayer;
    isComputerTurn = false;
}

// Obtenir un mouvement aléatoire
function getRandomMove() {
    const availableMoves = gameState
        .map((cell, index) => cell === '' ? index : null)
        .filter(cell => cell !== null);
    
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

// Obtenir un mouvement de niveau moyen
function getMediumMove() {
    // Essayer de gagner
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameState[a] === currentPlayer && gameState[b] === currentPlayer && gameState[c] === '') return c;
        if (gameState[a] === currentPlayer && gameState[c] === currentPlayer && gameState[b] === '') return b;
        if (gameState[b] === currentPlayer && gameState[c] === currentPlayer && gameState[a] === '') return a;
    }
    
    // Bloquer le joueur
    const opponent = currentPlayer === 'X' ? 'O' : 'X';
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameState[a] === opponent && gameState[b] === opponent && gameState[c] === '') return c;
        if (gameState[a] === opponent && gameState[c] === opponent && gameState[b] === '') return b;
        if (gameState[b] === opponent && gameState[c] === opponent && gameState[a] === '') return a;
    }
    
    // Prendre le centre si disponible
    if (gameState[4] === '') return 4;
    
    // Sinon, mouvement aléatoire
    return getRandomMove();
}

// Obtenir un mouvement de niveau difficile
function getHardMove() {
    // Utiliser l'algorithme minimax pour le niveau difficile
    return minimax(gameState, currentPlayer).index;
}

// Algorithme minimax pour l'IA
function minimax(newBoard, player) {
    const availableMoves = newBoard
        .map((cell, index) => cell === '' ? index : null)
        .filter(cell => cell !== null);
    
    // Vérifier les conditions terminales
    if (checkWinForPlayer(newBoard, currentPlayer)) {
        return { score: 10 };
    } else if (checkWinForPlayer(newBoard, currentPlayer === 'X' ? 'O' : 'X')) {
        return { score: -10 };
    } else if (availableMoves.length === 0) {
        return { score: 0 };
    }
    
    // Évaluer tous les mouvements possibles
    const moves = [];
    for (let i = 0; i < availableMoves.length; i++) {
        const move = {};
        move.index = availableMoves[i];
        
        // Faire le mouvement
        newBoard[availableMoves[i]] = player;
        
        // Récupérer le score en appelant minimax récursivement
        if (player === currentPlayer) {
            move.score = minimax(newBoard, currentPlayer === 'X' ? 'O' : 'X').score;
        } else {
            move.score = minimax(newBoard, currentPlayer).score;
        }
        
        // Annuler le mouvement
        newBoard[availableMoves[i]] = '';
        
        moves.push(move);
    }
    
    // Choisir le meilleur mouvement
    let bestMove;
    if (player === currentPlayer) {
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }
    
    return moves[bestMove];
}

// Vérifier s'il y a un gagnant
function checkWinner() {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
            // Marquer les cellules gagnantes
            cells[a].classList.add('win');
            cells[b].classList.add('win');
            cells[c].classList.add('win');
            return true;
        }
    }
    return false;
}

// Vérifier s'il y a un gagnant pour un joueur spécifique
function checkWinForPlayer(board, player) {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (board[a] === player && board[b] === player && board[c] === player) {
            return true;
        }
    }
    return false;
}

// Vérifier s'il y a égalité
function checkDraw() {
    return !gameState.includes('');
}

// Gérer la victoire
function handleWin() {
    gameActive = false;
    winSound.play();
    
    // Mettre à jour les scores
    scores[currentPlayer]++;
    updateScoreDisplay();
    
    // Afficher le résultat
    resultTitle.textContent = 'Victoire !';
    resultMessage.textContent = `Le joueur ${currentPlayer} a gagné !`;
    resultModal.classList.remove('hidden');
}

// Gérer l'égalité
function handleDraw() {
    gameActive = false;
    nullSound.play();
    
    // Mettre à jour les scores
    scores.draw++;
    updateScoreDisplay();
    
    // Afficher le résultat
    resultTitle.textContent = 'Égalité !';
    resultMessage.textContent = 'Aucun joueur n\'a gagné.';
    resultModal.classList.remove('hidden');
}

// Initialiser le jeu
document.addEventListener('DOMContentLoaded', () => {
    initEvents();
});