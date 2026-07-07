const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const restartButton = document.getElementById("restartButton");
const controlButtons = document.querySelectorAll("[data-direction]");

const tileCount = 24;
const tileSize = canvas.width / tileCount;
const gameSpeed = 115;

const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const keyDirections = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};

let snake;
let food;
let direction;
let nextDirection;
let score;
let gameTimer;
let gameState = "ready";

function resetGame() {
  snake = [
    { x: 11, y: 12 },
    { x: 10, y: 12 },
    { x: 9, y: 12 },
  ];
  direction = directions.right;
  nextDirection = directions.right;
  score = 0;
  food = createFood();
  gameState = "ready";
  updateScore();
  draw();
}

function startGame() {
  clearInterval(gameTimer);
  resetGame();
  gameState = "playing";
  overlay.classList.add("is-hidden");
  gameTimer = setInterval(updateGame, gameSpeed);
}

function updateGame() {
  direction = nextDirection;

  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };
  const willEatFood = nextHead.x === food.x && nextHead.y === food.y;

  if (hasWallCollision(nextHead) || hasSelfCollision(nextHead, willEatFood)) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (willEatFood) {
    score += 10;
    updateScore();
    food = createFood();
  } else {
    snake.pop();
  }

  draw();
}

function createFood() {
  let newFood;

  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y));

  return newFood;
}

function changeDirection(newDirectionName) {
  const requestedDirection = directions[newDirectionName];

  if (!requestedDirection || gameState !== "playing") {
    return;
  }

  const isOpposite =
    requestedDirection.x + direction.x === 0 && requestedDirection.y + direction.y === 0;

  if (!isOpposite) {
    nextDirection = requestedDirection;
  }
}

function togglePause() {
  if (gameState === "playing") {
    gameState = "paused";
    clearInterval(gameTimer);
    showOverlay("已暂停", "按空格继续游戏。", "继续游戏");
    return;
  }

  if (gameState === "paused") {
    gameState = "playing";
    overlay.classList.add("is-hidden");
    gameTimer = setInterval(updateGame, gameSpeed);
  }
}

function hasWallCollision(position) {
  return (
    position.x < 0 || position.x >= tileCount || position.y < 0 || position.y >= tileCount
  );
}

function hasSelfCollision(position, willEatFood) {
  const body = willEatFood ? snake : snake.slice(0, -1);

  return body.some((segment) => segment.x === position.x && segment.y === position.y);
}

function endGame() {
  gameState = "ended";
  clearInterval(gameTimer);
  showOverlay("游戏结束", `最终得分：${score}`, "重新开始");
}

function showOverlay(title, text, buttonText) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  restartButton.textContent = buttonText;
  overlay.classList.remove("is-hidden");
}

function updateScore() {
  scoreElement.textContent = score;
}

function draw() {
  drawBoard();
  drawFood();
  drawSnake();
}

function drawBoard() {
  ctx.fillStyle = "#eef5e7";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#dce6d4";
  ctx.lineWidth = 1;

  for (let index = 1; index < tileCount; index += 1) {
    const position = index * tileSize;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#1d6333" : "#2d7d46";
    drawRoundedTile(segment.x, segment.y, 5);
  });
}

function drawFood() {
  const centerX = food.x * tileSize + tileSize / 2;
  const centerY = food.y * tileSize + tileSize / 2;
  const radius = tileSize * 0.36;

  ctx.fillStyle = "#d84435";
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoundedTile(x, y, radius) {
  const gap = 2;
  const left = x * tileSize + gap;
  const top = y * tileSize + gap;
  const size = tileSize - gap * 2;

  ctx.beginPath();
  ctx.roundRect(left, top, size, size, radius);
  ctx.fill();
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  const directionName = keyDirections[event.code];

  if (directionName) {
    event.preventDefault();
    changeDirection(directionName);
  }
});

restartButton.addEventListener("click", () => {
  if (gameState === "paused") {
    togglePause();
    return;
  }

  startGame();
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    changeDirection(button.dataset.direction);
  });
});

resetGame();
