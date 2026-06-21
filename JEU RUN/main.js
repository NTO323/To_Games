const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");

const BASE_WIDTH = 400;
const BASE_HEIGHT = 700;

canvas.width = BASE_WIDTH;
canvas.height = BASE_HEIGHT;

let gameOver=false,distance=0,time=25;
let normalPlayerSpeed=8,normalObstacleSpeed=10;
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
player.x=lanes[player.lane]-player.width/2;
targetX=player.x;
let playerImg=new Image();
playerImg.src="../IMG/08PLAYER.png";

let obstacleImg = new Image();
obstacleImg.src = "../IMG/08COLISION.png";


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
obstacleSpeed=normalObstacleSpeed+(boostPower*3);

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

if(spawn>300){
createObstacle();
spawn=0;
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

ctx.fillStyle="white";
ctx.fillRect(
star.x,
star.y,
star.size,
star.size
);

});

if(speedAnim > 0){

ctx.strokeStyle = "rgba(255,255,255,0.35)";
ctx.lineWidth = 1;

for(let i=0;i<6;i++){

let x = Math.random()*BASE_WIDTH;
let y = Math.random()*BASE_HEIGHT;

ctx.beginPath();
ctx.moveTo(x,y);

ctx.lineTo(
x,
y + 4 + speedAnim*2
);

ctx.stroke();

}

}

ctx.drawImage(
playerImg,
player.x,
player.y,
player.width,
player.height
);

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

ctx.fillStyle="white";
ctx.font="18px Arial";
ctx.fillText("Objectif : 200m",120,40);
}

update();