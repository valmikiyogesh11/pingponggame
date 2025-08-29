const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const PADDLE_MARGIN = 12;

const BALL_SIZE = 14;

// Game objects
let playerY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
let aiY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
let ball = {
    x: WIDTH / 2 - BALL_SIZE / 2,
    y: HEIGHT / 2 - BALL_SIZE / 2,
    vx: 5 * (Math.random() > 0.5 ? 1 : -1),
    vy: 3 * (Math.random() > 0.5 ? 1 : -1)
};

let playerScore = 0;
let aiScore = 0;

// Control player's paddle with mouse
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;
    // Clamp
    playerY = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, playerY));
});

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawBall(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
}

function resetBall() {
    ball.x = WIDTH / 2 - BALL_SIZE / 2;
    ball.y = HEIGHT / 2 - BALL_SIZE / 2;
    ball.vx = 5 * (Math.random() > 0.5 ? 1 : -1);
    ball.vy = 3 * (Math.random() > 0.5 ? 1 : -1);
}

function updateAI() {
    // Simple AI: move toward the ball, but with a speed limit
    const aiCenter = aiY + PADDLE_HEIGHT / 2;
    const ballCenter = ball.y + BALL_SIZE / 2;
    const speed = 4;

    if (aiCenter < ballCenter - 10) {
        aiY += speed;
    } else if (aiCenter > ballCenter + 10) {
        aiY -= speed;
    }
    // Clamp
    aiY = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, aiY));
}

function checkCollision() {
    // Top/Bottom walls
    if (ball.y <= 0 || ball.y + BALL_SIZE >= HEIGHT) {
        ball.vy *= -1;
    }

    // Player paddle
    if (
        ball.x <= PADDLE_MARGIN + PADDLE_WIDTH &&
        ball.y + BALL_SIZE >= playerY &&
        ball.y <= playerY + PADDLE_HEIGHT
    ) {
        ball.x = PADDLE_MARGIN + PADDLE_WIDTH; // Prevent getting stuck
        ball.vx *= -1.08; // Increase speed slightly
        // Add some "spin" based on where it hits
        let hitPos = (ball.y + BALL_SIZE / 2 - (playerY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ball.vy += hitPos * 2;
    }

    // AI paddle
    if (
        ball.x + BALL_SIZE >= WIDTH - PADDLE_MARGIN - PADDLE_WIDTH &&
        ball.y + BALL_SIZE >= aiY &&
        ball.y <= aiY + PADDLE_HEIGHT
    ) {
        ball.x = WIDTH - PADDLE_MARGIN - PADDLE_WIDTH - BALL_SIZE;
        ball.vx *= -1.08;
        let hitPos = (ball.y + BALL_SIZE / 2 - (aiY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ball.vy += hitPos * 2;
    }

    // Score: left wall (AI scores)
    if (ball.x < 0) {
        aiScore++;
        document.getElementById('aiScore').textContent = aiScore;
        resetBall();
    }
    // Score: right wall (Player scores)
    if (ball.x + BALL_SIZE > WIDTH) {
        playerScore++;
        document.getElementById('playerScore').textContent = playerScore;
        resetBall();
    }
}

function updateBall() {
    ball.x += ball.vx;
    ball.y += ball.vy;
}

function draw() {
    // Clear
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Middle line
    ctx.strokeStyle = '#666';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    drawRect(PADDLE_MARGIN, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, '#0ff');
    drawRect(WIDTH - PADDLE_MARGIN - PADDLE_WIDTH, aiY, PADDLE_WIDTH, PADDLE_HEIGHT, '#f00');

    // Draw ball
    drawBall(ball.x, ball.y, BALL_SIZE, '#fff');
}

function gameLoop() {
    updateAI();
    updateBall();
    checkCollision();
    draw();
    requestAnimationFrame(gameLoop);
}

resetBall();
gameLoop();