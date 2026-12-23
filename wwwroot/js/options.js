import { generate } from "https://esm.sh/random-words";

const turnListOpt = document.getElementById('turnListOpt');
const newMoveBtn = document.getElementById('newMoveBtn');
const applyBtn = document.getElementById('applyBtn');
const DEFAULT_TURNS = ['Paper', 'Rock', 'Scissors'];

const KEY = 'rps:turns';

function saveTurns(turns){
  try{
    localStorage.setItem(KEY, JSON.stringify(turns));
  }catch (e) {
    console.error('Cannot save moves', e);
  }
}

function loadTurns(){
  try{
    const raw = localStorage.getItem(KEY);
    const turnsArr = raw ? JSON.parse(raw) : null;
    return Array.isArray(turnsArr) ? turnsArr : null;
  }catch{
    return null;
  }
}

function readTurnsFromDom(){
  const result = []

  for(const li of turnListOpt.children){
    result.push(li.dataset.name);
  }
  return result;
}

function pushNewMove(initName){
  const liTurn = document.createElement('li');
  liTurn.className = 'flex gap-2 shrink-0 h-auto rounded-xl border-4 p-1 bg-[#F7F3EE] border-[#E19D29] text-[#2E3604] cursor-grab'
  liTurn.setAttribute('draggable', true);
  liTurn.dataset.name = initName;
  const name = document.createElement('span');
  name.className = 'flex-8 truncate';
  name.id = 'moveName'

  name.textContent = initName;
  const removeBtn = document.createElement('span');
  removeBtn.type = 'button';
  removeBtn.id = 'removeBtn';
  removeBtn.className = 'flex-1 inline-flex items-center justify-center leading-none shrink-0 rounded-lg text-lg leading-none text-[#4E5E07]/40 transition hover:bg-[#B4552F]/10 hover:text-[#B4552F] cursor-pointer';
  removeBtn.innerHTML = `
    <svg viewBox="0 0 24 24" class="size-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 6h18"/>
      <path d="M8 6V4h8v2"/>
      <path d="M19 6l-1 14H6L5 6"/>
      <path d="M10 11v6M14 11v6"/>
    </svg>
  `;
  const editBtn = document.createElement('span');
  editBtn.type = 'button';
  editBtn.id = 'editBtn';
  editBtn.className = 'flex-1 inline-flex items-center justify-center leading-none shrink-0 rounded-lg text-lg leading-none text-[#4E5E07]/40 transition hover:bg-[#B4552F]/10 hover:text-[#B4552F] cursor-pointer';
  editBtn.innerHTML = `
    <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 20h9"/>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/>
    </svg>
  `;
  liTurn.append(name, editBtn, removeBtn);
  turnListOpt.append(liTurn);
}

let turnsArrayOpt = loadTurns() ?? [...DEFAULT_TURNS];
for(let i = 0; i < turnsArrayOpt.length; i++){
    pushNewMove(turnsArrayOpt[i]);
};

const dialog = document.getElementById('confirmDialog');
const confirmText = document.getElementById('confirmText');
let pendingLi = null;

turnListOpt.addEventListener('click', (e) => {
  const btn = e.target.closest('#removeBtn');
  if (!btn) return;

  pendingLi = btn.closest('li');
  confirmText.textContent = `Delete "${pendingLi.querySelector('span').textContent}"?`;
  dialog.showModal();
  
});

document.getElementById('confirmDelete').addEventListener('click', () => {
  if(pendingLi){
    pendingLi.remove();
    pendingLi = null;
    dialog.close();
  }
})

document.getElementById('cancelDelete').addEventListener('click', () => {
  pendingLi = null;
  dialog.close();
})


const renameDialog = document.getElementById('renameDialog');
const renameText = document.getElementById('renameText');
const editValidation = document.getElementById('editValidation');
turnListOpt.addEventListener('click', (e) => {
  const btn = e.target.closest('#editBtn');
  if (!btn) return;

  editValidation.classList.add('hidden');

  pendingLi = btn.closest('li');
  const targetMoveText = pendingLi.querySelector('#moveName');
  renameText.value = targetMoveText.textContent;
  renameDialog.showModal();
});

document.getElementById('confirmEdit').addEventListener('click', () => {
  if(pendingLi){
    const curList = readTurnsFromDom();
    const newName = renameText.value.trim();

    if (!newName) return;
    if(curList.indexOf(newName) >= 0){
      editValidation.classList.remove('hidden');
      editValidation.textContent = "That move's already in your kit";
      return;
    }
    const index = [...turnListOpt.children].indexOf(pendingLi);
    const oldMove = pendingLi.querySelector('#moveName');
    oldMove.textContent = newName;
    pendingLi.dataset.name = newName;
    
    pendingLi = null;
    renameDialog.close();
  }
})

renameText.addEventListener('input', () => {
  const value = renameText.value.trim();
  if(value.length === 0){
    confirmEdit.disabled = 1;
    confirmEdit.classList.add('opacity-15')
  }else{
    confirmEdit.disabled = 0;
    confirmEdit.classList.remove('opacity-15')
    editValidation.classList.add('hidden');
  }
})

document.getElementById('cancelEdit').addEventListener('click', () => {
  pendingLi = null;
  renameDialog.close();
})


let dragged = null;
turnListOpt.addEventListener('dragstart', e => {
  dragged = e.target.closest('li');
  dragged.classList.add('opacity-40');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', '');
});

turnListOpt.addEventListener('dragover', e => {
  e.preventDefault();

  const target = e.target.closest('li');
  if(!target || target === dragged) return;

  const rect = target.getBoundingClientRect();
  const after = e.clientY > rect.top + rect.height / 2;
  turnListOpt.insertBefore(dragged, after ? target.nextSibling : target);
})

turnListOpt.addEventListener('dragend', e => {
  dragged.classList.remove('opacity-40');
  dragged = null;
})

newMoveBtn.addEventListener('click', () => {
  let randName = generate();
  randName = randName[0].toUpperCase() + randName.slice(1);
  pushNewMove(randName);
})

applyBtn.addEventListener('click', () => {
  const curTurns = readTurnsFromDom();
  const applyWarn = document.getElementById('applyWarn');
  if(curTurns.length % 2 == 0 || curTurns.length < 3){
    applyWarn.classList.remove('hidden');
    applyWarn.textContent = "The count of moves must be odd and >= 3, so every move wins and loses the same number of times.";
    applyBtn.animate(
      [{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '0' }],
      { duration: 220, easing: 'ease-in-out' }
    );

    setTimeout(() => {
      applyWarn.animate(
        [
          { opacity: 1 },
          { opacity: 1, offset: 0.85 },
          { opacity: 0 },
        ],
        { duration: 2200, easing: 'linear' }
      ).onfinish = () => applyWarn.classList.add('hidden');
    }, 2000);
    return;
  }

  saveTurns(curTurns);
})







