const boot=document.querySelector('#boot');
const menu=document.querySelector('#menu');
const gameRoot=document.querySelector('#game');
let game=null;
let loading=false;
async function start(){
  if(loading)return;
  loading=true;
  menu.classList.add('hidden');
  gameRoot.classList.remove('hidden');
  boot.classList.remove('hidden');
  boot.querySelector('p').textContent='CARREGANDO MOTOR 3D...';
  try{
    if(!game){
      const {Game}=await import('./systems/Game.js');
      game=new Game(document.querySelector('#gameCanvas'));
      gameRoot.classList.toggle('mobile',matchMedia('(pointer:coarse)').matches);
    }
    boot.classList.add('hidden');
    game.start();
  }catch(error){
    console.error('Falha ao iniciar o jogo:',error);
    boot.querySelector('p').textContent='FALHA AO CARREGAR. VERIFIQUE A INTERNET E TOQUE PARA TENTAR NOVAMENTE.';
    const retry=document.createElement('button');
    retry.textContent='TENTAR NOVAMENTE';
    retry.className='primary';
    retry.style.marginTop='18px';
    retry.onclick=()=>{retry.remove();start();};
    boot.appendChild(retry);
  }finally{loading=false;}
}
function showMenu(){if(game)game.stop();boot.classList.add('hidden');gameRoot.classList.add('hidden');document.querySelector('#pause').classList.add('hidden');document.querySelector('#result').classList.add('hidden');menu.classList.remove('hidden');}
document.querySelector('#startBtn').addEventListener('click',start);
document.querySelector('#trainingBtn').addEventListener('click',()=>{start().then(()=>game?.notify('TREINAMENTO INICIADO'));});
document.querySelector('#exitBtn').addEventListener('click',()=>{game?.pause();document.querySelector('#pause').classList.remove('hidden');});
document.querySelector('#resumeBtn').addEventListener('click',()=>{document.querySelector('#pause').classList.add('hidden');game?.resume();});
document.querySelector('#restartBtn').addEventListener('click',()=>{document.querySelector('#pause').classList.add('hidden');game?.restart();});
document.querySelector('#menuBtn').addEventListener('click',showMenu);
document.querySelector('#againBtn').addEventListener('click',()=>{document.querySelector('#result').classList.add('hidden');game?.restart();});
document.querySelector('#resultMenuBtn').addEventListener('click',showMenu);
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&game&&!gameRoot.classList.contains('hidden')){if(game.paused){document.querySelector('#pause').classList.add('hidden');game.resume();}else{game.pause();document.querySelector('#pause').classList.remove('hidden');}}});
document.querySelectorAll('[data-action]').forEach(b=>{const action=b.dataset.action;b.addEventListener('pointerdown',e=>{e.preventDefault();if(action==='fire')game?.setFiring(true);else game?.action(action);});b.addEventListener('pointerup',()=>{if(action==='fire')game?.setFiring(false);});b.addEventListener('pointercancel',()=>{if(action==='fire')game?.setFiring(false);});});
boot.classList.add('hidden');
