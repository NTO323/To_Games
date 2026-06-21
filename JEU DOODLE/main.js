const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const BASE_WIDTH = 360;
const BASE_HEIGHT = 640;
let lastPlatformX = BASE_WIDTH / 2;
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
// ================= SPRITES =================

const sprites = {
  groundL: new Image(),
  groundR: new Image(),

  upL: new Image(),
  upR: new Image(),

  downL: new Image(),
  downR: new Image()
};

sprites.groundL.src = "../IMG/02APL_L.png";
sprites.groundR.src = "../IMG/02APL_R.png";

sprites.upL.src = "../IMG/02ENL_L.png";
sprites.upR.src = "../IMG/02ENL_R.png";

sprites.downL.src = "../IMG/02DES_L.png";
sprites.downR.src = "../IMG/02DES_R.png";

const cloudImg = new Image();
cloudImg.src = "../IMG/02NUAGE.png";

const platformImg = new Image();
platformImg.src = "../IMG/02PLATEFORM.png";

window.addEventListener("resize", resize);
resize();

// ================= PLAYER =================
const player = {
  x: 0,
  y: 0,
  w: 35,
  h: 35,
  vx: 0,
  vy: 0,
  direction: "R"
};

let canJump = false;
let onGround = false;

// ================= PHYSICS =================
const gravity = 0.5;
const jumpPower = -12;

// ================= PLATFORMS =================
let platforms = [];

// ================= CAMERA =================
let cameraY = 0;

// ================= SCORE =================
let score = 0;

// ================= INIT =================
function createGame() {
  platforms = [];

  const startPlatform = {
    x: BASE_WIDTH / 2 - 40,
    y: BASE_HEIGHT - 120,
    w: 80,
    h: 10,
    type: "start",
    shake: 0,
    falling: false
  };

  platforms.push(startPlatform);

  player.x = startPlatform.x + 20;
  player.y = startPlatform.y - player.h;
  player.vy = 0;

  canJump = true;

// plateformes initiales
let y = startPlatform.y - 120;

for (let i = 0; i < 15; i++) {

  y -= 60 + Math.random() * 30;
const doubleChance =
  Math.max(0.15, 0.7 - score / 3000);

const isDouble = Math.random() < doubleChance;

  if (isDouble) {

    const gap = 160 + Math.random() * 80;

    let x1 = 40 + Math.random() * (BASE_WIDTH - 200);
    let x2 = x1 + gap;

    x2 = Math.min(x2, BASE_WIDTH - 80);

[x1,x2].forEach(x =>
  platforms.push({...makePlatform(y),x})
);
  } else {

    platforms.push(makePlatform(y));

  }
}
}
function drawBackground() {

const grad = ctx.createLinearGradient(
  0,
  0,
  0,
  BASE_HEIGHT
);

grad.addColorStop(0, "#ffe29a");
grad.addColorStop(1, "#ff9b42");

ctx.fillStyle = grad;
ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // déplacement lent du décor
  const bgOffset = (-cameraY * 0.3) % 64;

  // nuages pixel-art
if (cloudImg.complete) {

  const bgOffset = (-cameraY * 0.3) % 120;

  for (let y = -120; y < BASE_HEIGHT + 120; y += 120) {

    const yy = y + bgOffset;

    for (let x = -40; x < BASE_WIDTH + 80; x += 140) {

      ctx.drawImage(
        cloudImg,
        x,
        yy,
        64,
        64
      );

    }
  }
}

  // petits pixels décoratifs
  ctx.fillStyle = "#fff0b8";

  for (let y = -32; y < BASE_HEIGHT + 32; y += 32) {

    const yy = y + (bgOffset * 1.5);

    for (let x = 0; x < BASE_WIDTH; x += 40) {

      if ((x + y) % 80 === 0) {
        ctx.fillRect(x, yy, 2, 2);
      }

    }
  }
}


function makePlatform(y, x = null) {

  if (x === null) {

const direction = Math.random() < 0.5 ? -1 : 1;

const horizontalGap =
  160 + Math.random() * 100;

x = lastPlatformX + direction * horizontalGap;

x = Math.max(
  20,
  Math.min(BASE_WIDTH - 100, x)
);
  }

  lastPlatformX = x;

  return {
    x,
    y,
    w: 80,
    h: 10,
    type: "normal",
    shake: 0,
    falling: false
  };
}

createGame();

// ================= INPUT =================
let keys = {};

window.addEventListener("keydown", e => keys[e.code] = true);
window.addEventListener("keyup", e => keys[e.code] = false);

// mobile
let touchX = null;

canvas.addEventListener("touchstart", e => {
  touchX = e.touches[0].clientX;
});

canvas.addEventListener("touchmove", e => {
  let x = e.touches[0].clientX;
  player.vx = (x < touchX) ? -5 : 5;
});

// ================= UPDATE =================
function update() {
onGround = false;
  player.vx = 0;

  if (keys["ArrowLeft"]) player.vx = -5;
  if (keys["ArrowRight"]) player.vx = 5;
  if (player.vx < 0) player.direction = "L";
if (player.vx > 0) player.direction = "R";

  // saut (1 seul par contact)
  if ((keys["ArrowUp"] || keys["Space"]) && canJump) {
    player.vy = jumpPower;
    canJump = false;
  }

  // physics
  player.x += player.vx;
  player.vy += gravity;
  player.y += player.vy;

  // wrap horizontal
  if (player.x > BASE_WIDTH) player.x = 0;
  if (player.x < 0) player.x = BASE_WIDTH;

  // camera follow (only up)
  if (player.y < cameraY + BASE_HEIGHT * 0.4) {
    cameraY = player.y - BASE_HEIGHT * 0.4;
  }

  let touchedThisFrame = false;
onGround = touchedThisFrame;
  // ================= PLATFORMS =================
  platforms.forEach(p => {

    if (p.falling) {
      p.y += 8;
      return;
    }

    // collision (only from top)
    if (
      player.vy > 0 &&
      player.x < p.x + p.w &&
      player.x + player.w > p.x &&
      player.y + player.h < p.y + 15 &&
      player.y + player.h + player.vy >= p.y
    ) {
      player.y = p.y - player.h;
      player.vy = jumpPower;

      canJump = true;
      touchedThisFrame = true;

      if (p.type !== "start") {
        p.shake = 1;
      }
    }

    // shake → fall
    if (p.shake > 0) {
      p.shake++;
      if (p.shake > 25 && p.type !== "start") {
        p.falling = true;
      }
    }
  });

onGround = touchedThisFrame;
  // 🔥 FIX IMPORTANT : saut toujours possible après contact
  if (touchedThisFrame) {
    canJump = true;
  }

  // ================= GENERATION INFINIE =================
let highest = Math.min(...platforms.map(p => p.y));

while (highest > cameraY - BASE_HEIGHT) {


const verticalGap =
  Math.min(
    220,
    140 + score / 40
  );

highest -= verticalGap + Math.random() * 50;


  // 1 plateforme ou 2 plateformes
const doubleChance =
  Math.max(0.05, 0.6 - score / 1000);

const isDouble = Math.random() < doubleChance;

  const y = highest;

  if (isDouble) {
    const gap = 160 + Math.random() * 80;

    let x1 = 40 + Math.random() * (BASE_WIDTH - 200);
    let x2 = x1 + gap;

    // éviter sortie écran
    x2 = Math.min(x2, BASE_WIDTH - 80);

    platforms.push({
      ...makePlatform(y),
      x: x1
    });

    platforms.push({
      ...makePlatform(y),
      x: x2
    });

  } else {
    platforms.push(makePlatform(y));
  }
}

  // cleanup
  platforms = platforms.filter(p => p.y < cameraY + BASE_HEIGHT + 200);

  // ================= DEATH =================
  if (player.y - cameraY > BASE_HEIGHT) {
    alert("Perdu ! Score: " + score);
    location.reload();
  }

  // score
  score = Math.max(score, Math.floor(-cameraY / 3));
}

// ================= DRAW =================
function draw() {
ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

drawBackground();

ctx.save();
ctx.translate(0, -cameraY);

  // player
let sprite;

// au sol
if (onGround) {

  sprite =
    player.direction === "L"
      ? sprites.groundL
      : sprites.groundR;

}
// montée
else if (player.vy < 0) {

  sprite =
    player.direction === "L"
      ? sprites.upL
      : sprites.upR;

}
// descente
else {

  sprite =
    player.direction === "L"
      ? sprites.downL
      : sprites.downR;

}

ctx.drawImage(
  sprite,
  player.x,
  player.y,
  player.w,
  player.h
);

  // platforms
  platforms.forEach(p => {

    ctx.save();

    if (p.shake > 0 && p.shake < 25) {
      ctx.translate((Math.random() - 0.5) * 4, 0);
    }

platformImg.complete &&
ctx.drawImage(platformImg,p.x,p.y,p.w,p.h);
    ctx.restore();
  });

  ctx.restore();
}

// ================= LOOP =================
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();