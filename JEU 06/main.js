const colors = [
"red",
"blue",
"green",
"yellow"
];

const values = [
"0","1","2","3","4","5","6","7","8","9",
"+2","+4"
];

let deck = [];
let playerHand = [];
let enemyHand = [];
let discardPile = [];
let playerTurn = true;

let turnTimer;
let timeLeft = 10;

function createDeck(){

    deck = [];

    for(let color of colors){

        for(let value of values){

            deck.push({
                color,
                value
            });
        }
    }

    shuffle(deck);
}

function shuffle(array){

    for(let i=array.length-1;i>0;i--){

        let j=Math.floor(Math.random()*(i+1));

        [array[i],array[j]] =
        [array[j],array[i]];
    }
}
function refillDeck(){

    if(discardPile.length <= 1) return;

    const lastCard =
    discardPile.pop();

    deck = [...discardPile];

    shuffle(deck);

    discardPile = [lastCard];
}
function drawCard(){

    if(deck.length === 0){

        refillDeck();

        if(deck.length === 0){
            return null;
        }
    }

    return deck.pop();
}
function giveCards(hand, amount){

    for(let i=0;i<amount;i++){

        const card = drawCard();

        if(card){
            hand.push(card);
        }
    }
}

function startGame(){

    createDeck();

    playerHand = [];
    enemyHand = [];

    for(let i=0;i<7;i++){

        playerHand.push(drawCard());
        enemyHand.push(drawCard());
    }

    discardPile = [drawCard()];

    render();
    startTurnTimer();
}

function render(){

    const player =
    document.getElementById("player");

    player.innerHTML="";

    playerHand.forEach((card,index)=>{

    const el =
    document.createElement("div");

    const playable = canPlay(card);

    el.className =
    `card ${card.color} ${playable ? "" : "unplayable"}`;

    el.innerHTML = card.value;

    if(playable && playerTurn){
    el.onclick = () => playCard(index);
}
    player.appendChild(el);
});

    const enemy =
    document.getElementById("enemy");

    enemy.innerHTML="";

    enemyHand.forEach(()=>{

        const el =
        document.createElement("div");

        el.className="card back";

        enemy.appendChild(el);
    });

 const discard =
document.getElementById("discard");

discard.innerHTML = "";

const visibleCards =
discardPile.slice(-10);

visibleCards.forEach((card,index)=>{

    const el =
    document.createElement("div");

    el.className =
    `card center-card ${card.color} discard-card`;

    el.innerHTML = card.value;

    const angle =
    (Math.random()*16)-8;

    const offsetX =
    (Math.random()*20)-10;

    const offsetY =
    (Math.random()*20)-10;

    el.style.left = "50%";
    el.style.top = "50%";

    el.style.transform =
    `translate(-50%, -50%)
     translate(${offsetX}px, ${offsetY}px)
     rotate(${angle}deg)`;

    el.style.zIndex = index;

    discard.appendChild(el);

});
}

function canPlay(card){

    if(!card) return false;

    const top =
    discardPile[discardPile.length-1];

    if(!top) return false;

    return (
        card.color === top.color ||
        card.value === top.value ||
        card.value === "+4"
    );
}
function playCard(index){
    clearInterval(turnTimer);

    const card = playerHand[index];
    if(!playerTurn) return;
    

    if(!canPlay(card)){
        setMessage("Carte invalide");
        return;
    }
    playerTurn = false;
animateCardToCenter(index, card);

playerHand.splice(index,1);

render();

setTimeout(()=>{

    discardPile.push(card);
    applyEffect(card,false);

    render();

},350);

    if(playerHand.length===0){

    clearInterval(turnTimer);

    setMessage("🎉 UNO ! Tu gagnes !");
    return;
}
    setTimeout(enemyTurn,1000);
}

function enemyTurn(){

    let played = false;

    for(let i=0;i<enemyHand.length;i++){

        if(canPlay(enemyHand[i])){

            const card =
            enemyHand.splice(i,1)[0];
            animateEnemyCard(card);

setTimeout(()=>{

    discardPile.push(card);
    applyEffect(card,true);

    render();

},400);


            played = true;

            break;
        }
    }

    if(!played){

        animateDrawCard(false);

setTimeout(()=>{

    enemyHand.push(drawCard());

    render();

},180);
    }
setTimeout(()=>{

    playerTurn = true;

    render();

    startTurnTimer();

},450);

    if(enemyHand.length===0){

    clearInterval(turnTimer);

    setMessage("💀 L'ennemi gagne !");
}
}

function applyEffect(card,isEnemy){

    if(card.value === "+2"){

        if(isEnemy){
            giveCards(playerHand, 2);
        }else{
            giveCards(enemyHand, 2);
        }
    }

    if(card.value === "+4"){

        if(isEnemy){
            giveCards(playerHand, 4);
        }else{
            giveCards(enemyHand, 4);
        }
    }
}

document
.getElementById("deck")
.addEventListener("click",()=>{

    if(!playerTurn) return;
    clearInterval(turnTimer);

    playerTurn = false;

    animateDrawCard(true);

setTimeout(()=>{

    playerHand.push(drawCard());

    render();

},180);

setTimeout(enemyTurn,1000);
});
function setMessage(text){

    document
    .getElementById("message")
    .textContent=text;

    setTimeout(()=>{

        document
        .getElementById("message")
        .textContent="";

    },2000);
}
function startTurnTimer(){

    clearInterval(turnTimer);

    timeLeft = 10;

    updateTimerDisplay();

    turnTimer = setInterval(()=>{

        timeLeft--;

        updateTimerDisplay();

        if(timeLeft <= 0){

            clearInterval(turnTimer);

            playerTimeout();
        }

    },1000);
}

function updateTimerDisplay(){

    document.getElementById("timer").textContent =
    `Temps restant : ${timeLeft}s`;
}
function playerTimeout(){

    if(!playerTurn) return;

    playerTurn = false;

    playerHand.push(drawCard());

    render();

    setMessage("Temps écoulé ! Carte piochée.");

    setTimeout(enemyTurn,1000);
}
function animateCardToCenter(index, card){

    const cards =
    document.querySelectorAll("#player .card");

    const clickedCard = cards[index];

    if(!clickedCard) return;

    const rect =
    clickedCard.getBoundingClientRect();

    const flying =
    clickedCard.cloneNode(true);

    flying.classList.add("playing-card");

    flying.style.left = rect.left + "px";
    flying.style.top = rect.top + "px";

    document.body.appendChild(flying);


    const target =
    discard.getBoundingClientRect();

    setTimeout(()=>{

        const randomRotation =
            (Math.random()*30)-15;

        flying.style.left =
        target.left + "px";

        flying.style.top =
        target.top + "px";

        flying.style.transform =
        `rotate(${randomRotation}deg)`;

    },10);

    setTimeout(()=>{

        flying.remove();

    },400);
}
function animateEnemyCard(card){

    const enemyCards =
    document.querySelectorAll("#enemy .card");

    const enemyCard =
    enemyCards[0];

    if(!enemyCard) return;

    const rect =
    enemyCard.getBoundingClientRect();

    const flying =
    enemyCard.cloneNode(true);

    flying.classList.add("playing-card");

    flying.style.left = rect.left + "px";
    flying.style.top = rect.top + "px";

    document.body.appendChild(flying);

    const discard =
    document.getElementById("discard");

    const target =
    discard.getBoundingClientRect();

    setTimeout(()=>{

        const angle =
        (Math.random()*30)-15;

        flying.style.left =
        target.left + "px";

        flying.style.top =
        target.top + "px";

        flying.style.transform =
        `rotate(${angle}deg)`;

    },10);

    setTimeout(()=>{

        flying.remove();

    },400);
}
function animateDrawCard(isPlayer = true){

    const deck =
    document.getElementById("deck");

    const rect =
    deck.getBoundingClientRect();

    const flying =
    document.createElement("div");

    flying.className = "card back playing-card";

    flying.style.left = rect.left + "px";
    flying.style.top = rect.top + "px";

    document.body.appendChild(flying);

    let target;

    if(isPlayer){

        target =
        document.getElementById("player")
        .getBoundingClientRect();

    }else{

        target =
        document.getElementById("enemy")
        .getBoundingClientRect();
    }

    setTimeout(()=>{

        flying.style.transition =
        "left .18s ease-out, top .18s ease-out";

        flying.style.left =
        (target.left + target.width/2) + "px";

        flying.style.top =
        (target.top + target.height/2) + "px";

    },10);

    setTimeout(()=>{

        flying.remove();

    },220);
}

startGame();
