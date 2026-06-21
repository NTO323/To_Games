const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

function drawBackground() {
  // ciel global
  const grad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  grad.addColorStop(0, "#ffd27a");
  grad.addColorStop(1, "#ff8a3d");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // soleil pixel
  ctx.fillStyle = "#fff2b2";
  ctx.fillRect(290, 30, 8, 8);
  ctx.fillRect(298, 30, 8, 8);
  ctx.fillRect(282, 38, 8, 8);
  ctx.fillRect(290, 38, 8, 8);

  // nuages pixel simples
  ctx.fillStyle = "#ffe9c2";
  for (let i = 0; i < 3; i++) {
    const x = 40 + i * 120;
    const y = 60 + (i % 2) * 20;

    ctx.fillRect(x, y, 16, 8);
    ctx.fillRect(x + 8, y - 8, 16, 8);
    ctx.fillRect(x + 16, y, 16, 8);
  }

  // séparateurs de zones désert
  for (let i = 0; i < 3; i++) {
    const y = i * zoneHeight;

    // sable base
    ctx.fillStyle =
      i === 0 ? "#f7c46c" :
      i === 1 ? "#f2b35a" :
                "#eaa24a";

    ctx.fillRect(0, y, BASE_WIDTH, zoneHeight);

    // petits grains pixel
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    for (let j = 0; j < 40; j++) {
      const px = (j * 37) % BASE_WIDTH;
      const py = y + (j * 19) % zoneHeight;

      ctx.fillRect(px, py, 2, 2);
    }

    // dunes stylisées
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    ctx.fillRect(0, y + zoneHeight - 20, BASE_WIDTH, 20);
  }
}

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
function resize() {
  const scale = Math.min(
    window.innerWidth / BASE_WIDTH,
    window.innerHeight / BASE_HEIGHT
  );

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

let lives = 3;
let gameOver = false;
let victory = false;

let startTime = Date.now();
let duration = 30000;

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
    speed: 3 + Math.random() * 3
  });
}

setInterval(() => {
  if (!gameOver && !victory) spawnEnemy();
}, 700);

// ================= SHOOT =================

const BULLET_OFFSET_Y = 50;

function shoot() {
  if (gameOver || victory) return;

  bullets.push({
    x: players[selectedZone].x + 50,
    y: players[selectedZone].y - BULLET_OFFSET_Y,
    zone: selectedZone,
    speed: 7
  });
}

// ================= INPUT =================

document.addEventListener("keydown", e => {
  if (e.code === "Space") shoot();
});

canvas.addEventListener("click", e => {
  const pos = getMousePos(e);
  selectedZone = Math.floor(pos.y / zoneHeight);
});

canvas.addEventListener("touchstart", e => {
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();

  const scaleY = BASE_HEIGHT / rect.height;

  const y = (touch.clientY - rect.top) * scaleY;

  selectedZone = Math.floor(y / zoneHeight);
});
function showEndMessage() {
  const msg = document.getElementById("message");

  if (gameOver) {
    msg.textContent = "PERDU";
  }

  if (victory) {
    msg.textContent = "GAGNÉ";
  }
}
// ================= UPDATE =================

function update() {
  document.getElementById("lives").textContent = lives;
if (gameOver || victory) {
  showEndMessage();
  return;
}


  // bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].x += bullets[i].speed;

    if (bullets[i].x > BASE_WIDTH) {
      bullets.splice(i, 1);
      continue;
    }
  }

  // enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].x -= enemies[i].speed;

    if (enemies[i].x < 50) {
      enemies.splice(i, 1);
      lives--;

      if (lives <= 0) gameOver = true;
      continue;
    }
  }

  // collisions
for (let bi = bullets.length - 1; bi >= 0; bi--) {
  for (let ei = enemies.length - 1; ei >= 0; ei--) {

    const b = bullets[bi];
    const e = enemies[ei];

    if (
      b.zone === e.zone &&
      b.x < e.x + CACTUS_SIZE &&
      b.x + 10 > e.x
    ) {
      bullets.splice(bi, 1);
      enemies.splice(ei, 1);
      break;
    }
  }
}

  // timer
  const elapsed = Date.now() - startTime;
  if (elapsed >= duration) {
    victory = true;
  }
  animTimer++;

if (animTimer > 10) {
  animFrame = 1 - animFrame;
  animTimer = 0;
}

}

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
    ctx.drawImage(sprite, p.x, p.y - size, size, size);
  }
});
  // bullets
  bullets.forEach(b => {
    ctx.fillStyle = "black";
    ctx.fillRect(b.x, b.y - 3, 10, 6);
  });

  // enemies

enemies.forEach(e => {
  if (cactus.complete) {
    ctx.drawImage(
      cactus,
      e.x,
      e.y - CACTUS_SIZE,
      CACTUS_SIZE,
      CACTUS_SIZE
    );
  }
});

  // UI
  const remaining = Math.max(
    0,
    Math.ceil((duration - (Date.now() - startTime)) / 1000)
  );
document.getElementById("timer").textContent = remaining;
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