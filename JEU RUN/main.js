const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const params = new URLSearchParams(window.location.search);
const difficulty = params.get("difficulty") || "medium";
const BASE_WIDTH = 400;
const BASE_HEIGHT = 700;

canvas.width = BASE_WIDTH;
canvas.height = BASE_HEIGHT;

let gameOver=false,distance=0,time=25;
let normalPlayerSpeed = 8;
let normalObstacleSpeed;
let spawnThreshold;
let playerSpeed=8,obstacleSpeed=7;
let slowed=false,slowTimer=0,hitAnim=0;
let player={lane:1,x:0,y:500,width:70,height:70};
let lanes=[80,200,320],obstacles=[];
let boostActive=false,boostPower=0;
let boostMax=4;
let boostTime=2;
let speedAnim=0;
let recoverySpeed=0;
let targetX=200;
let trailParticles = [];
player.x=lanes[player.lane]-player.width/2;
targetX=player.x;
let playerImg=new Image();
playerImg.src="../IMG/08PLAYER.png";

let obstacleImg = new Image();
obstacleImg.src = "../IMG/08COLISION.png";

function setDifficulty() {
    switch(difficulty) {
        case "easy":
            normalObstacleSpeed = 4;
            spawnThreshold = 450;
            break;

        case "medium":
            normalObstacleSpeed = 7;
            spawnThreshold = 300;
            break;

        case "hard":
            normalObstacleSpeed = 11;
            spawnThreshold = 180;
            break;

        default:
            normalObstacleSpeed = 7;
            spawnThreshold = 300;
    }
}
setDifficulty();
function resize() {
    const scale = Math.min(
        window.innerWidth / BASE_WIDTH,
        window.innerHeight / BASE_HEIGHT
    );

    canvas.style.width = BASE_WIDTH * scale + "px";
    canvas.style.height = BASE_HEIGHT * scale + "px";
}

window.addEventListener("resize", resize);
resize();

document.addEventListener("keydown",e=>{
if(e.key==="ArrowLeft"){
player.lane=Math.max(0,player.lane-1);
targetX=lanes[player.lane]-player.width/2;
}

if(e.key==="ArrowRight"){
player.lane=Math.min(2,player.lane+1);
targetX=lanes[player.lane]-player.width/2;
}

if(e.code==="Space")boostActive=true;
});
document.addEventListener("keyup",e=>{
    if(e.code==="Space"){
        boostActive=false;
    }
});

function createObstacle(){
let lane=Math.floor(Math.random()*3);

obstacles.push({
x:lanes[lane]-25,
y:-60,
width:50,
height:50,
img:obstacleImg,

angle:Math.random()*Math.PI*2,

rotationSpeed:
(Math.random()*0.03+0.01) *
(Math.random()<0.5 ? -1 : 1)
});
}

function collision(a,b){
return a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
}

let spawn=0;

function update(){
if(gameOver)return;

time-=1/60;

if(!slowed){

    if(boostActive){
        boostPower += boostMax/(boostTime*60);
        if(boostPower>boostMax) boostPower=boostMax;
    }else{
        boostPower -= boostMax/(boostTime*60);
        if(boostPower<0) boostPower=0;
    }

}
playerSpeed=normalPlayerSpeed+boostPower;
obstacleSpeed=normalObstacleSpeed+(boostPower*2);

if(slowed){
slowTimer-=1/60;

let slowRatio=slowTimer/3;

playerSpeed=2+(normalPlayerSpeed-2)*(1-slowRatio);
obstacleSpeed=2+(normalObstacleSpeed-2)*(1-slowRatio);

boostPower=0;

if(slowTimer<=0){
slowed=false;
}
}

speedAnim=boostPower;

distance+=playerSpeed/60;

document.getElementById("distance").innerHTML=Math.floor(distance);
document.getElementById("time").innerHTML=Math.ceil(time);

player.x+=(targetX-player.x)*0.35;
spawn+=obstacleSpeed;

if (spawn > spawnThreshold) {
    createObstacle();
    spawn = 0;
}
obstacles.forEach(o=>{
o.y+=obstacleSpeed;
o.angle += o.rotationSpeed;

if(collision(player,o)&&!slowed){
slowed=true;
slowTimer=3;
boostPower=0;
boostActive=false;
hitAnim=30;
o.y=800;
}
});

obstacles = obstacles.filter(o => o.y < BASE_HEIGHT + 50);

if(distance>=200){
gameOver=true;
alert("🏆 Course terminée !");
}

if(time<=0&&distance<200){
gameOver=true;
alert("💥 Temps écoulé !");
}
trailParticles.push({
    x: player.x + player.width / 2 + (Math.random() * 16 - 8),
    y: player.y + player.height - 5,
    size: Math.random() * 1 + 0.5,
    life: 25
});

trailParticles.forEach(p => {
    p.y += 2;
    p.life--;
});

trailParticles = trailParticles.filter(p => p.life > 0);

draw();
requestAnimationFrame(update);
}

let stars=[];

for(let i=0;i<120;i++){
stars.push({
x:Math.random()*BASE_WIDTH,
y:Math.random()*BASE_HEIGHT,
size:Math.random()*2+1
});
}

function draw(){
ctx.clearRect(0,0,BASE_WIDTH,BASE_HEIGHT);

let shake=0;

if(hitAnim>0){
shake=Math.random()*10-5;
hitAnim--;
}

if(speedAnim>0){
shake+=Math.random()*speedAnim-speedAnim/2;
}

ctx.save();
ctx.translate(shake,0);

ctx.fillStyle="#000";
ctx.fillRect(0,0,BASE_WIDTH,BASE_HEIGHT);

stars.forEach(star=>{

star.y += obstacleSpeed*0.4;

if(star.y > BASE_HEIGHT){
star.y=0;
star.x=Math.random()*BASE_WIDTH;
}

const stretch = speedAnim * 2; // 0 → 8 pixels environ

ctx.strokeStyle = "white";
ctx.lineWidth = star.size;

ctx.beginPath();
ctx.moveTo(star.x, star.y);
ctx.lineTo(
    star.x,
    star.y + star.size + stretch
);
ctx.stroke();

});
trailParticles.forEach(p => {

    const alpha = p.life / 25;

    ctx.strokeStyle = `rgba(255,255,120,${alpha})`;
    ctx.fillStyle = `rgba(255,255,120,${alpha})`;

    const stretch = boostPower * 1.5;

    if(stretch < 1){

        ctx.beginPath();
        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );
        ctx.fill();

    }else{

        ctx.lineWidth = p.size;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);

        ctx.lineTo(
            p.x,
            p.y + stretch
        );

        ctx.stroke();

    }

});

if(slowed){

    const blink = Math.sin(Date.now() * 0.02);

    ctx.globalAlpha = blink > 0 ? 1 : 0.2;

}else{

    ctx.globalAlpha = 1;

}

ctx.drawImage(
    playerImg,
    player.x,
    player.y,
    player.width,
    player.height
);

ctx.globalAlpha = 1;
obstacles.forEach(o=>{

ctx.save();

ctx.translate(
o.x + o.width/2,
o.y + o.height/2
);

ctx.rotate(o.angle);

ctx.drawImage(
o.img,
-o.width/2,
-o.height/2,
o.width,
o.height
);

ctx.restore();

});
ctx.restore();

if(hitAnim>0){
ctx.fillStyle="rgba(255,0,0,0.25)";
ctx.fillRect(0,0,BASE_WIDTH,BASE_HEIGHT);
}


}

update();