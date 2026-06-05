const board = document.getElementById('board');
const messageBox = document.getElementById('message');
const keyboardEl = document.getElementById('keyboard');
const resetButton = document.getElementById('reset-btn');

let words = [];
let secretWord = "";
let currentRow = 0;
let currentGuess = "";
let gameOver = false;
const keys = "QWERTZUIOPASDFGHJKLYXCVBNM".split("");

// 1. STAVBA MŘÍŽKY
function initBoard() {
    board.innerHTML = '';
    for (let i = 0; i < 6; i++) {
        const row = document.createElement('div');
        row.className = 'row';
        for (let j = 0; j < 5; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            row.appendChild(cell);
        }
        board.appendChild(row);
    }
}

// 2. STAVBA KLÁVESNICE
function initKeyboard() {
    keyboardEl.innerHTML = '';
    keys.forEach(key => {
        const button = document.createElement('button');
        button.textContent = key;
        button.id = `key-${key}`;
        button.className = 'key';
        button.onclick = () => handleInput(key);
        keyboardEl.appendChild(button);
    });
}

// 3. NAČTENÍ SLOV
async function nactiSlova() {
    try {
        const response = await fetch('5-letter-words.txt');
        const text = await response.text();
        words = text.split('\n')
            .map(s => s.trim().toUpperCase())
            .filter(s => s.length === 5);
        if (words.length === 0) throw new Error("Prázdný seznam");
        secretWord = words[Math.floor(Math.random() * words.length)];
        console.log("Slovo načteno."); // Pro debug v F12
        initBoard();
        initKeyboard();
    } catch (error) {
        if (messageBox) messageBox.textContent = "Chyba: Soubor slova.txt nenalezen!";
        console.error(error);
    }
}

// 4. KONTROLA SLOVA
function checkGuess() {
    const row = board.children[currentRow];
    const guessArr = currentGuess.split("");
    const secretArr = secretWord.split("");
    const result = new Array(5).fill("absent");

    // Zelená kola
    guessArr.forEach((letter, i) => {
        if (letter === secretArr[i]) {
            result[i] = "correct";
            secretArr[i] = null;
        }
    });

    // Žlutá kola
    guessArr.forEach((letter, i) => {
        if (result[i] !== "correct" && secretArr.includes(letter)) {
            result[i] = "present";
            secretArr[secretArr.indexOf(letter)] = null;
        }
    });

    // Barvení mřížky a klávesnice
    result.forEach((status, i) => {
        const letter = guessArr[i];
        row.children[i].classList.add(status);
        const keyBtn = document.getElementById(`key-${letter}`);
        if (keyBtn) {
            if (status === 'correct') {
                keyBtn.className = 'key correct';
            } else if (status === 'present' && !keyBtn.classList.contains('correct')) {
                keyBtn.className = 'key present';
            } else if (status === 'absent' && !keyBtn.classList.contains('correct') && !keyBtn.classList.contains('present')) {
                keyBtn.className = 'key absent';
            }
        }
    });

    if (currentGuess === secretWord) {
        messageBox.textContent = "VÍTĚZSTVÍ! 🎉";
        gameOver = true;
    } else if (currentRow === 5) {
        messageBox.textContent = "PROHRA. SLOVO: " + secretWord;
        gameOver = true;
    } else {
        currentRow++;
        currentGuess = "";
    }
}

// 5. OBSLUHA VSTUPU
function handleInput(key) {
    if (gameOver) return;
    if (key === 'ENTER' || key === 'Enter') {
        if (currentGuess.length === 5) checkGuess();
    } else if (key === 'BACKSPACE' || key === 'Backspace') {
        currentGuess = currentGuess.slice(0, -1);
    } else if (/^[a-zA-Z]$/.test(key) && currentGuess.length < 5) {
        currentGuess += key.toUpperCase();
    }

    // Překreslení aktuálního řádku
    const row = board.children[currentRow];
    if (row) {
        for (let i = 0; i < 5; i++) {
            row.children[i].textContent = currentGuess[i] || "";
        }
    }
}

// 6. RESET HRY
function resetGame() {
    currentRow = 0;
    currentGuess = "";
    gameOver = false;
    if (messageBox) messageBox.textContent = "";

    if (words.length > 0) {
        secretWord = words[Math.floor(Math.random() * words.length)];
        console.log("Nové slovo načteno.");
    }

    initBoard();
    initKeyboard();
}

// POSLUCHAČE UDÁLOSTÍ
window.addEventListener('keydown', (e) => handleInput(e.key));
if (resetButton) resetButton.addEventListener('click', resetGame);

// START HRY
nactiSlova();