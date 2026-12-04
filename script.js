
const buttonColours = ["green", "red", "yellow", "blue"];

let gamePattern = [];
let userClickedPattern = [];

let started = false;
let acceptingInput = false;
let level = 0;
let score = 0;
let soundEnabled = true;
let isNewBest = false;
let sequenceTimeouts = [];

let highScore = Number(localStorage.getItem("simonHighScore")) || 0;

const levelTitle = document.getElementById("level-title");
const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("high-score");
const instruction = document.getElementById("game-instruction");

const soundToggle = document.getElementById("sound-toggle");

const gameOverScreen = document.getElementById("game-over-screen");
const finalScoreDisplay = document.getElementById("final-score");
const bestScoreMessage = document.getElementById("best-score-message");
const restartButton = document.getElementById("restart-button");

const gameButtons = document.querySelectorAll(".btn");

highScoreDisplay.textContent = highScore;

function playSound(name) {
    if (!soundEnabled) return;

    const audio = new Audio(`sounds/${name}.mp3`);

    audio.play().catch(() => {});
}

function clearSequenceTimeouts() {
    sequenceTimeouts.forEach(timeout => clearTimeout(timeout));
    sequenceTimeouts = [];
}

function animatePress(color) {
    const button = document.getElementById(color);

    button.classList.add("pressed");

    setTimeout(() => {
        button.classList.remove("pressed");
    }, 180);
}

function flashButton(color) {
    const button = document.getElementById(color);

    button.classList.add("pressed");

    setTimeout(() => {
        button.classList.remove("pressed");
    }, 300);
}

function updateScore() {
    scoreDisplay.textContent = score;

    if (score > highScore) {
        highScore = score;
        isNewBest = true;

        highScoreDisplay.textContent = highScore;

        localStorage.setItem("simonHighScore", highScore);
    }
}

function startGame() {
    if (started) return;

    clearSequenceTimeouts();

    started = true;
    acceptingInput = false;

    gamePattern = [];
    userClickedPattern = [];

    level = 0;
    score = 0;
    isNewBest = false;

    updateScore();

    gameOverScreen.hidden = true;
    document.body.classList.remove("game-over");

    instruction.textContent = "Watch the pattern. Repeat the sequence.";

    nextSequence();
}

function nextSequence() {
    userClickedPattern = [];
    acceptingInput = false;

    level++;

    levelTitle.textContent = "Level " + level;
    instruction.textContent = "Watch carefully...";

    const randomNumber = Math.floor(Math.random() * buttonColours.length);
    const randomChosenColour = buttonColours[randomNumber];

    gamePattern.push(randomChosenColour);

    let delay = 500;

    gamePattern.forEach(color => {
        const timeout = setTimeout(() => {
            flashButton(color);
            playSound(color);
        }, delay);

        sequenceTimeouts.push(timeout);
        delay += 700;
    });

    const inputTimeout = setTimeout(() => {
        acceptingInput = true;
        instruction.textContent = "Your turn! Repeat the pattern.";
    }, delay);

    sequenceTimeouts.push(inputTimeout);
}

function checkAnswer(currentLevel) {
    if (gamePattern[currentLevel] === userClickedPattern[currentLevel]) {

        if (userClickedPattern.length === gamePattern.length) {

            acceptingInput = false;

            score = level;
            updateScore();

            instruction.textContent = "Perfect! Get ready for the next round.";

            const timeout = setTimeout(() => {
                nextSequence();
            }, 900);

            sequenceTimeouts.push(timeout);
        }

    } else {
        gameOver();
    }
}

function handleButtonClick(color) {
    if (!started || !acceptingInput) return;

    userClickedPattern.push(color);

    playSound(color);
    animatePress(color);

    checkAnswer(userClickedPattern.length - 1);
}

function gameOver() {
    started = false;
    acceptingInput = false;

    clearSequenceTimeouts();

    playSound("wrong");

    document.body.classList.add("game-over");

    levelTitle.textContent = "Game Over!";

    finalScoreDisplay.textContent = score;

    bestScoreMessage.textContent = isNewBest
        ? "✦ New personal best!"
        : "Keep going. You can beat your best!";

    gameOverScreen.hidden = false;

    setTimeout(() => {
        document.body.classList.remove("game-over");
    }, 250);
}

function restartGame() {
    clearSequenceTimeouts();

    gameOverScreen.hidden = true;
    document.body.classList.remove("game-over");

    levelTitle.textContent = "Press A Key to Start";
    instruction.textContent = "Watch the pattern. Repeat the sequence.";

    started = false;
    acceptingInput = false;

    gamePattern = [];
    userClickedPattern = [];

    level = 0;
    score = 0;
    isNewBest = false;

    updateScore();
}

gameButtons.forEach(button => {
    button.addEventListener("click", () => {
        handleButtonClick(button.id);
    });
});

document.addEventListener("keydown", event => {
    if (
        event.repeat ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
    ) return;

    if (!gameOverScreen.hidden) return;

    const keyMap = {
        "1": "green",
        "2": "red",
        "3": "yellow",
        "4": "blue"
    };

    if (!started) {
        startGame();
        return;
    }

    const chosenColour = keyMap[event.key];

    if (chosenColour) {
        handleButtonClick(chosenColour);
    }
});

soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    soundToggle.textContent = soundEnabled
        ? "♫ SOUND ON"
        : "♫ SOUND OFF";

    soundToggle.setAttribute("aria-pressed", soundEnabled);
});

restartButton.addEventListener("click", restartGame);
