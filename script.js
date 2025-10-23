const ball = document.getElementById('ball');
const hoop = document.getElementById('hoop');
const net = document.getElementById('net');
const scoreDisplay = document.getElementById('score');
const gameContainer = document.getElementById('game-container');
const powerBar = document.getElementById('power-bar');
const trajectoryDotsContainer = document.getElementById('trajectory-dots');
const gameOverScreen = document.getElementById('game-over-screen');

let score = 0;
let isShooting = false;
let isGameOver = false;
let power = 0;
let shotAngle = -45;
let canScore = true;

const SCORE_TO_WIN = 5;
const gravity = 0.5;
const bounceFactor = 0.7;
const rimBounceFactor = 0.5;

const containerRect = gameContainer.getBoundingClientRect();

// --- Trajectory Arc ---
const trajectoryDots = [];
const NUM_DOTS = 15;
const TIME_STEP = 0.1;

function createTrajectoryDots() {
    for (let i = 0; i < NUM_DOTS; i++) {
        const dot = document.createElement('div');
        dot.classList.add('trajectory-dot');
        trajectoryDotsContainer.appendChild(dot);
        trajectoryDots.push(dot);
    }
}

function updateTrajectory() {
    if (isGameOver) return;
    const speed = power / 3;
    let simVelocityX = Math.cos(shotAngle) * speed;
    let simVelocityY = Math.sin(shotAngle) * speed;
    const ballCenter = getBallCenter();
    let currentX = ballCenter.x, currentY = ballCenter.y;

    for (let i = 0; i < NUM_DOTS; i++) {
        simVelocityY += gravity * TIME_STEP * 10;
        currentX += simVelocityX * TIME_STEP * 10;
        currentY += simVelocityY * TIME_STEP * 10;
        trajectoryDots[i].style.left = `${currentX}px`;
        trajectoryDots[i].style.top = `${currentY}px`;
        trajectoryDots[i].style.display = 'block';
    }
}

function hideTrajectory() {
    for (const dot of trajectoryDots) dot.style.display = 'none';
}
// --- End Trajectory Arc ---

function getBallCenter() {
    const ballRect = ball.getBoundingClientRect();
    return { 
        x: ballRect.left - containerRect.left + ballRect.width / 2,
        y: ballRect.top - containerRect.top + ballRect.height / 2
    };
}

document.addEventListener('mousemove', (e) => {
    if (isShooting || isGameOver) return;
    const ballCenter = getBallCenter();
    shotAngle = Math.atan2(e.clientY - containerRect.top - ballCenter.y, e.clientX - containerRect.left - ballCenter.x);
    updateTrajectory();
});

gameContainer.addEventListener('wheel', (e) => {
    if (isShooting || isGameOver) return;
    e.preventDefault();
    power = Math.max(0, Math.min(100, power + (e.deltaY < 0 ? 5 : -5)));
    powerBar.style.width = `${power}%`;
    updateTrajectory();
});

gameContainer.addEventListener('mousedown', (e) => {
    if (isShooting || isGameOver || power === 0) return;
    isShooting = true;
    hideTrajectory();
    const speed = power / 3;
    velocityX = Math.cos(shotAngle) * speed;
    velocityY = Math.sin(shotAngle) * speed;
    requestAnimationFrame(animateBall);
});

document.addEventListener('keydown', (e) => {
    if (isGameOver && e.code === 'Space') {
        restartGame();
    }
});

function animateBall() {
    if (!isShooting) return;

    const ballRect = ball.getBoundingClientRect();
    const prevPos = { x: ballRect.left - containerRect.left, y: ballRect.top - containerRect.top };
    
    velocityY += gravity;
    let nextX = prevPos.x + velocityX;
    let nextY = prevPos.y + velocityY;

    const rimWidth = 5;
    const hoopRect = hoop.getBoundingClientRect();
    const hoopXStart = hoopRect.left - containerRect.left, hoopXEnd = hoopRect.right - containerRect.left;
    const hoopY = hoopRect.top - containerRect.top;

    if (canScore) {
        if (nextY + ballRect.height > hoopY && prevPos.y + ballRect.height < hoopY && velocityY > 0) {
            if (nextX + ballRect.width > hoopXStart && nextX < hoopXEnd) {
                velocityY *= -rimBounceFactor;
                nextY = hoopY - ballRect.height;
            }
        }
    }

    if (canScore && velocityY > 0 && (prevPos.y + ballRect.height/2) < hoopY && (nextY + ballRect.height/2) >= hoopY) {
        if (nextX + ballRect.width/2 > hoopXStart + rimWidth && nextX + ballRect.width/2 < hoopXEnd - rimWidth) {
            score++;
            scoreDisplay.textContent = `Score: ${score}`;
            canScore = false;
            net.classList.add('swish');
            setTimeout(() => net.classList.remove('swish'), 300);

            if (score >= SCORE_TO_WIN) {
                isGameOver = true;
                gameOverScreen.style.display = 'flex';
                hideTrajectory();
                return; // Stop animation immediately
            }
        }
    }

    if (nextY > containerRect.height || nextY < -200) {
        resetBall();
        return;
    }

    ball.style.left = `${nextX}px`;
    ball.style.top = `${nextY}px`;

    requestAnimationFrame(animateBall);
}

function resetBall() {
    isShooting = false;
    canScore = true;
    power = 0;
    powerBar.style.width = '0%';
    ball.style.left = '100px';
    ball.style.top = '540px';
    velocityX = 0;
    velocityY = 0;
    if (!isGameOver) updateTrajectory();
}

function restartGame() {
    isGameOver = false;
    score = 0;
    scoreDisplay.textContent = `Score: ${score}`;
    gameOverScreen.style.display = 'none';
    resetBall();
}

// Initialize
createTrajectoryDots();
restartGame(); // Use restartGame for initial setup