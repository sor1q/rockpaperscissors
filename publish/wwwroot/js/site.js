const turnList = document.getElementById('turnList');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const field = document.getElementById('field');
const playerField = document.getElementById('playerField');
const botField = document.getElementById('botField');
const mainText = document.getElementById('mainText');
const resolveDialog = document.getElementById('resolveDialog');
const commitText = document.getElementById('commitText');

const DEFAULT_TURNS = ['Rock', 'Paper', 'Scissors'];
const saved = JSON.parse(localStorage.getItem('rps:turns') ?? 'null');
let turnsArray = Array.isArray(saved) ? saved : DEFAULT_TURNS;

let maxTurnsPerPool = 5;
let lastTurnId = 0;

let pageIndex = 0;
const lastPageIndex = Math.max(0, Math.ceil(turnsArray.length / maxTurnsPerPool) - 1);

const game = {
  phase: 'player', // player, bot
  playerMove: null,
  botMove: null,
  result: null, // player, bot, draw
  botKey: null,
  botCommit: null,
};

async function hmacHex(key, message){
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw', enc.encode(key), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('')
}

function randomKey(bytes = 32){
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function startRound() {
  game.playerMove = null;
  game.botMove = null;
  game.result = null;
  game.botMove = turnsArray[Math.floor(Math.random() * turnsArray.length)];
  game.botKey = randomKey();

  const message = game.botMove;
  game.botCommit = await hmacHex(game.botKey, message);

  commitText.textContent = game.botCommit;
  resetSlot(playerField);
  resetSlot(botField);

  playerDoTurn();
}

function resetSlot(el) {
  el.textContent = '';
  el.classList.remove('opacity-15');
}


function render(){
  const start = pageIndex * maxTurnsPerPool;
  turnList.replaceChildren();
  showTurnsPoolFromIndex(start);
  nextBtn.disabled = pageIndex >= lastPageIndex;
  prevBtn.disabled = pageIndex <= 0;
}

prevBtn.addEventListener('click', () => {
  if(pageIndex > 0){pageIndex--}
  render();
  console.log(pageIndex);
});

nextBtn.addEventListener('click', () => {
  if(pageIndex < lastPageIndex){pageIndex++}
  render();
  console.log(pageIndex);
});


function showTurnsPoolFromIndex(a){
  let curTurnsAmount = 0;
  for(let i = a; i < turnsArray.length && curTurnsAmount < maxTurnsPerPool; i++){
    const liTurn = document.createElement('li');
    liTurn.className = 'shrink-0 w-auto h-auto rounded-xl border-4 px-4 py-3 bg-[#EFEAE4] border-[#E19D29] text-[#4E5E07] cursor-grab';
    liTurn.draggable = true;
    liTurn.dataset.name = turnsArray[i];
    liTurn.classList.add('cursor-grab', 'active:cursor-grabbing');
    liTurn.textContent = turnsArray[i];
    turnList.append(liTurn);
    curTurnsAmount++;
  };
  return curTurnsAmount;
}

function placeInPlayerField(name) {
  playerField.textContent = name;

  playerField.classList.remove('bg-[#EFEAE4]/30');
  playerField.classList.add(
    'flex', 'items-center', 'justify-center',
    'bg-[#EFEAE4]', 'border-[#E19D29]',
    'text-4xl', 'text-[#4E5E07]', 'px-4'
  );

  playerField.animate(
    [
      { scale: '0.3', opacity: 0.4 },
      { scale: '1', opacity: 1 },
    ],
    {
      duration: 280,
      easing: 'cubic-bezier(.2, .8, .2, 1)',
    }
  );

  game.phase = 'bot';
  game.playerMove = name;
  
  botField.textContent = '';
  botDoTurn();
}


function botDoTurn(){
  if(game.phase != 'bot') return;
  mainText.textContent = "Bot's turn, give me a second";

  setTimeout(() => {
    botField.textContent = game.botMove;

    botField.classList.remove('bg-[#EFEAE4]/30');
    botField.classList.add(
      'flex', 'items-center', 'justify-center',
      'bg-[#EFEAE4]', 'border-[#E19D29]',
      'text-4xl', 'text-[#4E5E07]', 'px-4'
    );
    botField.classList.remove('opacity-15');

    botField.animate(
      [
        { scale: '0.3', opacity: 0.4 },
        { scale: '1', opacity: 1 },
      ],
      {
        duration: 280,
        easing: 'cubic-bezier(.2, .8, .2, 1)',
      }
    );
    resolveRound();
  }, 1000);

}

function playerDoTurn(){
  game.phase = 'player'
  mainText.textContent = "Your turn. Choose wisely!";
  botField.classList.add('opacity-15');
}

function beats(pMoveIndex, bMoveIndex){
  const total = turnsArray.length;
  const k = (total - 1) / 2;

  const distance = (bMoveIndex - pMoveIndex + total) % total;
  return distance >= 1 && distance <= k;
}

function resolveRound(){
  setTimeout(() => {
    const pMoveIndex = turnsArray.indexOf(game.playerMove);
    const bMoveIndex = turnsArray.indexOf(game.botMove);
    const resolveText = document.getElementById('resolveText');
    const playerMoveText = document.getElementById('playerMoveText');
    const botMoveText = document.getElementById('botMoveText');
    const keyText = document.getElementById('keyText');
    const dialogCommitText = document.getElementById('dialogCommitText');

    if(pMoveIndex === bMoveIndex){
      game.result = 'draw';
      resolveText.textContent = "Draw"
    }else if(beats(pMoveIndex, bMoveIndex)){
      game.result = 'player';
      resolveText.textContent = "You won! Congratulations!"
    }else{
      game.result = 'bot'
      resolveText.textContent = "You lost. What a pity :("
    }
    playerMoveText.textContent = game.playerMove;
    botMoveText.textContent = game.botMove;
    keyText.textContent = game.botKey;
    dialogCommitText.textContent = game.botCommit;

    resolveDialog.showModal();
  }, 1000);
}

let dragged = null;
turnList.addEventListener('dragstart', e => {
  dragged = e.target.closest('li');
  dragged.classList.add('opacity-40');

  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', '');
});

turnList.addEventListener('dragend', e => {
  if(!dragged) return;
  e.preventDefault();
  dragged.classList.remove('opacity-40');
  dragged = null;

});

field.addEventListener('dragover', e => {
  if(!dragged) return;
  e.preventDefault();
  e.dataTransfer.effectAllowed = 'move';
})

field.addEventListener('drop', e => {
  if (game.phase !== 'player') return;
  if(!dragged) return;
  e.preventDefault();

  placeInPlayerField(dragged.dataset.name);
})

document.getElementById('againBtn').addEventListener('click', () => {
  startRound();
  resolveDialog.close();
})

render();
startRound();