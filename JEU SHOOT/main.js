const canvas = document.getElementById("gameCanvas");
const params = new URLSearchParams(window.location.search);
const difficulty = params.get("difficulty") || "easy";
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const raptor1 = new Image();
const raptor2 = new Image();
const cactus = new Image();
cactus.src = "../IMG/09CACTUS.png";
raptor1.src = "../IMG/09RAPTOR1.png";
raptor2.src = "../IMG/09RAPTOR2.png";
const CACTUS_SIZE = 50;
// animation
let animFrame = 0;
let animTimer = 0;

// ================= BASE RESOLUTION =================
const BASE_WIDTH = 360;
const BASE_HEIGHT = 640;

// ================= RESIZE =================
let lastW = 0;
function resize() {
  const scale = Math.min(
    window.innerWidth / BASE_WIDTH,
    window.innerHeight / BASE_HEIGHT
  );

  if (canvas.width === BASE_WIDTH && canvas.height === BASE_HEIGHT) return;
  canvas.style.width = BASE_WIDTH * scale + "px";
  canvas.style.height = BASE_HEIGHT * scale + "px";
  canvas.width = BASE_WIDTH;
  canvas.height = BASE_HEIGHT;
}
window.addEventListener("resize", resize);
resize();
// ================= GAME =================

const zoneHeight = BASE_HEIGHT / 3;
let selectedZone = 0;
let lives;
let gameOver = false;
let victory = false;
let totalEnemies;
let extraBullets;
let enemyMinSpeed;
let enemyMaxSpeed;

switch (difficulty) {
  case "medium":
    totalEnemies = 40;
    extraBullets = 3;
    enemyMinSpeed = 4;
    enemyMaxSpeed = 7;
    lives = 3;
    break;

  case "hard":
    totalEnemies = 50;
    extraBullets = 0;
    enemyMinSpeed = 5;
    enemyMaxSpeed = 9;
    lives = 1;
    break;

  default: // easy
    totalEnemies = 30;
    extraBullets = 5;
    enemyMinSpeed = 3;
    enemyMaxSpeed = 6;
    lives = 3;
}
let bulletsLeft = totalEnemies + extraBullets;
let enemiesSpawned = 0;
let enemiesKilled = 0;
let enemiesMissed = 0;
// ================= PLAYER =================

const players = [
  { x: 40, y: zoneHeight * 0 + zoneHeight - 40 },
  { x: 40, y: zoneHeight * 1 + zoneHeight - 40 },
  { x: 40, y: zoneHeight * 2 + zoneHeight - 40 }
];
// ================= OBJECTS =================

const bullets = [];
const enemies = [];

// ================= SPAWN =================

function spawnEnemy() {
  const zone = Math.floor(Math.random() * 3);
  enemies.push({
    x: BASE_WIDTH - 30,
    y: zone * zoneHeight + zoneHeight - 85,
    zone,
    speed: enemyMinSpeed + Math.random() * (enemyMaxSpeed - enemyMinSpeed)
  });
}

let spawnInterval = null;
function startSpawning() {
  if (spawnInterval) return;
  spawnInterval = setInterval(() => {
    if (gameOver || victory) return;
    if (enemiesSpawned >= totalEnemies) {
      clearInterval(spawnInterval);
      return;}
    spawnEnemy();
    enemiesSpawned++;
  }, 700);
}
startSpawning();
// ================= SHOOT =================

const BULLET_OFFSET_Y = 50;
function shoot() {
  if (gameOver || victory) return;
  if (bulletsLeft <= 0) return;
  bullets.push({
    x: players[selectedZone].x + 50,
    y: players[selectedZone].y - BULLET_OFFSET_Y,
    zone: selectedZone,
    speed: 7
  });
  bulletsLeft--;
}
// ================= INPUT =================

canvas.addEventListener("click", e => {
  const pos = getMousePos(e);
  selectedZone = Math.floor(pos.y / zoneHeight);
  shoot();
});

canvas.addEventListener("touchstart", e => {
  e.preventDefault();
  e.stopPropagation();
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  const scaleY = BASE_HEIGHT / rect.height;
  const y = (touch.clientY - rect.top) * scaleY;
  selectedZone = Math.floor(y / zoneHeight);
  shoot();
});

function showEndMessage() {
  const msg = document.getElementById("message");
  if (gameOver) {
    msg.textContent = "PERDU";}
  if (victory) {
    msg.textContent = "GAGNÉ";}
}
// ================= UPDATE =================

function update() {
let enemiesLeft = totalEnemies - (enemiesKilled + enemiesMissed);
document.getElementById("ammo").textContent = bulletsLeft;
document.getElementById("lives").textContent = lives;
document.getElementById("enemiesLeft").textContent = enemiesLeft;

if (gameOver || victory) {
  showEndMessage();
  return;}

  // bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].x += bullets[i].speed;
    if (bullets[i].x > BASE_WIDTH) {
      bullets.splice(i, 1);
      continue;}}
  // enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].x -= enemies[i].speed;
    if (enemies[i].x < 50) {
  enemies.splice(i, 1);
  lives--;
  enemiesMissed++;
  if (lives <= 0) gameOver = true;
  continue;}}

  // collisions
for (let bi = bullets.length - 1; bi >= 0; bi--) {
  for (let ei = enemies.length - 1; ei >= 0; ei--) {
    const b = bullets[bi];
    const e = enemies[ei];
    if (
      b.zone === e.zone &&
      b.x < e.x + CACTUS_SIZE &&
      b.x + 10 > e.x) {
      bullets.splice(bi, 1);
enemies.splice(ei, 1);
enemiesKilled++;
break;}}}

// victoire
if (
  enemiesKilled + enemiesMissed >= totalEnemies &&
  enemies.length === 0) {
  victory = true;}
  animTimer++;
if (animTimer > 10) {
  animFrame = 1 - animFrame;
  animTimer = 0;}}
// ================= DRAW =================

function draw() {
  ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  // zones
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    ctx.strokeRect(0, i * zoneHeight, BASE_WIDTH, zoneHeight);
  }

  // selected zone
  ctx.strokeStyle = "green";
  ctx.lineWidth = 5;
  ctx.strokeRect(0, selectedZone * zoneHeight, BASE_WIDTH, zoneHeight);

  // players
const size = 70;
players.forEach(p => {
  const sprite = animFrame === 0 ? raptor1 : raptor2;
  if (sprite.complete) {
    ctx.drawImage(sprite, p.x, p.y - size, size, size);}});

  // bullets
  bullets.forEach(b => {
    ctx.fillStyle = "black";
    ctx.fillRect(b.x, b.y - 3, 10, 6);});

  // enemies
enemies.forEach(e => {
  if (cactus.complete) {
    ctx.drawImage(
      cactus,
      e.x,
      e.y - CACTUS_SIZE,
      CACTUS_SIZE,
      CACTUS_SIZE);}});

  // UI
  ctx.fillStyle = "white";
  ctx.font = "20px Pixeled";
  // states
  ctx.fillStyle = "black";
  ctx.font = "40px Arial";
}
function getMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleY = BASE_HEIGHT / rect.height;
  const scaleX = BASE_WIDTH / rect.width;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}
// ================= LOOP =================

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();