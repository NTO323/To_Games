const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(window.location.search);
const difficulty = params.get("difficulty") || "easy";

const BASE_WIDTH = 360;
const BASE_HEIGHT = 640;

let gameTime;
let spawnDelay;
let speedMultiplier;
let extraFlashRobots;

switch (difficulty) {

  case "medium":
    gameTime = 30;
    spawnDelay = 380;
    speedMultiplier = 1.25;
    extraFlashRobots = 1; // 4 total
    break;

  case "hard":
    gameTime = 35;
    spawnDelay = 320;
    speedMultiplier = 1.5;
    extraFlashRobots = 2; // 5 total
    break;

  default: // easy
    gameTime = 25;
    spawnDelay = 450;
    speedMultiplier = 1;
    extraFlashRobots = 0;
}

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
const robotSprites = {
    right: [
        new Image(),
        new Image(),
        new Image()
    ],
    left: [
        new Image(),
        new Image(),
        new Image()
    ]
};

robotSprites.right[0].src = "../IMG/07ROBOT1R.png";
robotSprites.right[1].src = "../IMG/07ROBOT2R.png";
robotSprites.right[2].src = "../IMG/07ROBOT3R.png";

robotSprites.left[0].src = "../IMG/07ROBOT1L.png";
robotSprites.left[1].src = "../IMG/07ROBOT2L.png";
robotSprites.left[2].src = "../IMG/07ROBOT3L.png";
const countDisplay = document.getElementById("count");
const timerDisplay = document.getElementById("timerrobot");
const messageDisplay = document.getElementById("message");

let playerCount = 0;
let realCount = 0;
let fastSquaresRemaining = 3;
let gameRunning = false;
let spawnEnabled = false;

let squares = [];

const layers = [
    {
        y:0.72,
        size:80,
        speedMin:4,
        speedMax:6
    },
    {
        y:0.55,
        size:60,
        speedMin:3,
        speedMax:5
    },
    {
        y:0.38,
        size:40,
        speedMin:2,
        speedMax:4
    }
];

document.getElementById("plus").onclick = ()=>{
    if(gameRunning){
        playerCount++;
        countDisplay.textContent = playerCount;
    }
};

document.getElementById("minus").onclick = ()=>{
    if(gameRunning){
        playerCount--;
        countDisplay.textContent = playerCount;
    }
};

document.getElementById("playBtn").onclick = startGame;

function random(min,max){
    return Math.random()*(max-min)+min;
}

function spawnSquare(){

    const layerIndex = Math.floor(Math.random()*3);
    const layer = layers[layerIndex];

    const direction = Math.random() < 0.5 ? 1 : -1;

    const isFast =
        fastSquaresRemaining > 0 &&
        Math.random() < 0.08; // environ 8% de chance

    const size = layer.size;

const square = {
    layer: layerIndex,
    size: size,
    y: canvas.height * layer.y,
    speed: isFast
    ? random(18,25) * speedMultiplier
    : random(layer.speedMin,layer.speedMax) * speedMultiplier,
    direction: direction,
    fast: isFast,
    frame: 0,
    lastFrameChange: Date.now(),

    floatOffset: Math.random() * Math.PI * 2,
    floatAmplitude: random(4, 12),
    floatSpeed: random(0.03, 0.08)
};

    if(isFast){
        fastSquaresRemaining--;
    }

    if(direction === 1){
        square.x = -size;
    }else{
        square.x = canvas.width + size;
    }

    squares.push(square);
    realCount++;
}

function startGame(){
fastSquaresRemaining = 3;
    document.getElementById("startScreen").style.display="none";

    playerCount = 0;
    realCount = 0;

    countDisplay.textContent = "0";
    messageDisplay.textContent = "";

    squares = [];

    gameRunning = true;
    spawnEnabled = true;

    let timeLeft = gameTime;
    timerDisplay.textContent = timeLeft;

    const timerInterval = setInterval(()=>{

        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if(timeLeft === 5){
            spawnEnabled = false;
        }

        if(timeLeft <= 0){

            clearInterval(timerInterval);
            clearInterval(spawnInterval);

            gameRunning = false;

            if(playerCount === realCount){
                messageDisplay.textContent =
                "GAGNÉ ! ("+realCount+")";
            }else{
                messageDisplay.textContent =
                "PERDU ! Il y en avait "+realCount;
            }
        }

    },1000);

    let spawnInterval = null;
    spawnInterval = setInterval(() => {

    if (!spawnEnabled) return;

    if (Math.random() < 0.8) {
        spawnSquare();
    }

}, spawnDelay);
}

function drawBackground(){

    // Fond général
    ctx.fillStyle = "#140c24";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grille pixel techno
    ctx.strokeStyle = "#2d1f50";
    ctx.lineWidth = 1;

    for(let x=0; x<canvas.width; x+=32){
        ctx.beginPath();
        ctx.moveTo(x,0);
        ctx.lineTo(x,canvas.height);
        ctx.stroke();
    }

    for(let y=0; y<canvas.height; y+=32){
        ctx.beginPath();
        ctx.moveTo(0,y);
        ctx.lineTo(canvas.width,y);
        ctx.stroke();
    }

    // Tubes lumineux arrière
    ctx.fillStyle = "#00e5ff";

    for(let i=0; i<5; i++){
        let x = 80 + i*180;
        ctx.fillRect(x, 40, 20, 180);
    }
    
    // Plateforme fond
    ctx.fillStyle = "#40405c";
    ctx.fillRect(0, canvas.height*0.42, canvas.width, 20);

    // Plateforme milieu
    ctx.fillStyle = "#57577d";
    ctx.fillRect(0, canvas.height*0.58, canvas.width, 24);

    // Sol principal
    ctx.fillStyle = "#2a2a3f";
    ctx.fillRect(0, canvas.height*0.76, canvas.width, canvas.height*0.24);

    // Dalles du sol
    ctx.strokeStyle = "#4f4f7a";

    for(let x=0; x<canvas.width; x+=40){
        for(let y=canvas.height*0.76; y<canvas.height; y+=40){
            ctx.strokeRect(x, y, 40, 40);
        }
    }

    // Ligne néon sur le sol
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(0, canvas.height*0.76, canvas.width, 4);
}
function update(){

    drawBackground();

    for(let layer=2; layer>=0; layer--){

        for(let i=squares.length-1;i>=0;i--){

            const s = squares[i];

            if(s.layer !== layer) continue;

            s.x += s.speed * s.direction;
            const now = Date.now();

if (now - s.lastFrameChange >= 50) {
    s.frame = (s.frame + 1) % 3;
    s.lastFrameChange = now;
}

const spriteSet = s.direction === 1
    ? robotSprites.right
    : robotSprites.left;
const floatY =
    Math.sin(
        now * s.floatSpeed * 0.01 + s.floatOffset
    ) * s.floatAmplitude;
ctx.drawImage(
    spriteSet[s.frame],
    s.x,
    s.y + floatY,
    s.size,
    s.size
);

            if(
                s.x < -100 ||
                s.x > canvas.width+100
            ){
                squares.splice(i,1);
            }
        }
    }

    requestAnimationFrame(update);
}

update();