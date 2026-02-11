const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

let frame = 0;
let gameSpeed = 6;
let gravity = 0.8;
let score = 0;
let gameOver = false;
let lastPointPlayed = 0;
let deathSoundPlayed = false;

// ===== SOUNDS =====
const jumpSound = new Audio("assets/jump.wav");
const dieSound = new Audio("assets/die.wav");
const pointSound = new Audio("assets/point.wav");

// ===== LOAD SPRITES =====
const playerImgs = [new Image(), new Image()];
playerImgs[0].src = "assets/player1.png";
playerImgs[1].src = "assets/player2.png";

const chaserImgs = [new Image(), new Image()];
chaserImgs[0].src = "assets/chaser1.png";
chaserImgs[1].src = "assets/chaser2.png";

// ===== IMAGE LOADING CONTROL =====
let imagesLoaded = 0;
const totalImages = 4;

function checkImagesLoaded() {
  imagesLoaded++;
  if (imagesLoaded === totalImages) {
    loop();
  }
}

playerImgs[0].onload = checkImagesLoaded;
playerImgs[1].onload = checkImagesLoaded;
chaserImgs[0].onload = checkImagesLoaded;
chaserImgs[1].onload = checkImagesLoaded;

// ===== PLAYER =====
const player = {
  x: 120,
  y: 220,
  width: 50,
  height: 50,
  velocityY: 0,
  jumping: false
};

// ===== CHASER =====
const chaser = {
  x: 30,
  y: 220,
  width: 50,
  height: 50
};

// ===== CLOUDS =====
let clouds = [
  { x: 300, y: 40, w: 50 },
  { x: 600, y: 70, w: 70 },
  { x: 850, y: 50, w: 60 }
];

// ===== OBSTACLES =====
let obstacles = [];
let spawnDistance = 0;
let nextSpawnGap = randomGap();

function randomGap() {
  return 220 + Math.random() * 180;
}

function spawnObstacle() {
  const type = Math.floor(Math.random() * 4);

  if (type === 0) {
    obstacles.push({ x: canvas.width, y: 250, width: 20, height: 25, variant: "small" });
  } else if (type === 1) {
    obstacles.push({ x: canvas.width, y: 235, width: 25, height: 40, variant: "tall" });
  } else if (type === 2) {
    obstacles.push({ x: canvas.width, y: 250, width: 20, height: 25, variant: "small" });
    obstacles.push({ x: canvas.width + 28, y: 250, width: 20, height: 25, variant: "small" });
  } else {
    obstacles.push({ x: canvas.width, y: 255, width: 15, height: 20, variant: "mini" });
    obstacles.push({ x: canvas.width + 18, y: 255, width: 15, height: 20, variant: "mini" });
    obstacles.push({ x: canvas.width + 36, y: 255, width: 15, height: 20, variant: "mini" });
  }
}

// ===== INPUT =====
document.addEventListener("keydown", e => {
  if ((e.code === "Space" || e.code === "ArrowUp") && !player.jumping && !gameOver) {
    player.velocityY = -14;
    player.jumping = true;

    jumpSound.currentTime = 0;
    jumpSound.play();
  }

  if (gameOver && e.code === "KeyR") {
    location.reload();
  }
});

// ===== UPDATE =====
function update() {
  if (gameOver) return;

  frame++;
  score += 0.1;

  const intScore = Math.floor(score);

  if (intScore % 100 === 0 && intScore !== 0 && intScore !== lastPointPlayed) {
    pointSound.currentTime = 0;
    pointSound.play();
    lastPointPlayed = intScore;
  }

  gameSpeed = 6 + Math.min(6, Math.floor(score / 120));

  player.y += player.velocityY;
  player.velocityY += gravity;

  if (player.y >= 220) {
    player.y = 220;
    player.jumping = false;
  }

  if (chaser.x < player.x - 60) {
    chaser.x += 1.2 + gameSpeed * 0.05;
  }

  clouds.forEach(c => {
    c.x -= gameSpeed * 0.3;
    if (c.x < -100) {
      c.x = canvas.width + Math.random() * 200;
      c.y = 30 + Math.random() * 60;
    }
  });

  spawnDistance += gameSpeed;

  if (spawnDistance > nextSpawnGap) {
    spawnObstacle();
    spawnDistance = 0;
    nextSpawnGap = randomGap() + gameSpeed * 20;
  }

  obstacles.forEach(o => {
    o.x -= gameSpeed;

    if (
      player.x < o.x + o.width &&
      player.x + player.width > o.x &&
      player.y < o.y + o.height &&
      player.y + player.height > o.y
    ) {
      gameOver = true;

      if (!deathSoundPlayed) {
        dieSound.play();
        deathSoundPlayed = true;
      }
    }
  });

  obstacles = obstacles.filter(o => o.x > -60);
}

// ===== PIXEL CACTUS DRAWER =====
function drawCactus(o) {
  ctx.fillStyle = "#b266ff";

  if (o.variant === "mini") {
    ctx.fillRect(o.x + 5, o.y, 5, o.height);
    return;
  }

  if (o.variant === "small") {
    ctx.fillRect(o.x + 8, o.y, 5, o.height);
    ctx.fillRect(o.x, o.y + 8, 8, 5);
  }

  if (o.variant === "tall") {
    ctx.fillRect(o.x + 10, o.y, 5, o.height);
    ctx.fillRect(o.x, o.y + 12, 10, 5);
    ctx.fillRect(o.x + 15, o.y + 18, 10, 5);
  }
}

// ===== DRAW =====
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#e6ccff";
  ctx.fillRect(720, 30, 8, 8);
  ctx.fillRect(728, 30, 8, 8);
  ctx.fillRect(720, 38, 8, 8);
  ctx.fillRect(728, 38, 8, 8);

  ctx.fillStyle = "#d9b3ff";
  clouds.forEach(c => {
    ctx.fillRect(c.x, c.y, c.w, 8);
    ctx.fillRect(c.x + 10, c.y - 8, c.w - 20, 8);
  });

  ctx.fillStyle = "violet";
  ctx.fillRect(0, 270, canvas.width, 5);

  const animFrame = Math.floor(frame / 8) % 2;

  ctx.drawImage(playerImgs[animFrame], player.x, player.y, player.width, player.height);
  ctx.drawImage(chaserImgs[animFrame], chaser.x, chaser.y, chaser.width, chaser.height);

  obstacles.forEach(o => drawCactus(o));

  ctx.fillStyle = "violet";
  ctx.font = "18px monospace";
  ctx.fillText("Score: " + Math.floor(score), 750, 30);

  if (gameOver) {
    ctx.font = "30px monospace";
    ctx.fillText("Violet killed you", 350, 140);
    ctx.font = "16px monospace";
    ctx.fillText("Press R to Restart", 360, 180);
  }
}

// ===== LOOP =====
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
