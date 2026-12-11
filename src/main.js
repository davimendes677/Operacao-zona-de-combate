import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { Game } from './systems/Game.js';

const boot=document.querySelector('#boot');
const menu=document.querySelector('#menu');
const gameRoot=document.querySelector('#game');
let game=null;
function start(){menu.classList.add('hidden');gameRoot.classList.remove('hidden');gameRoot.classList.toggle('mobile',matchMedia('(pointer:coarse)').matches);if(!game)game=new Game(document.querySelector('#gameCanvas'));game.start();}
function showMenu(){if(game)game.stop();gameRoot.classList.add('hidden');document.querySelector('#pause').classList.add('hidden');document.querySelector('#result').classList.add('hidden');menu.classList.remove('hidden');}
document.querySelector('#startBtn').addEventListener('click',start);
document.querySelector('#trainingBtn').addEventListener('click',()=>{start();game.notify('TREINAMENTO INICIADO');});
document.querySelector('#exitBtn').addEventListener('click',()=>{game.pause();document.querySelector('#pause').classList.remove('hidden');});
document.querySelector('#resumeBtn').addEventListener('click',()=>{document.querySelector('#pause').classList.add('hidden');game.resume();});
document.querySelector('#restartBtn').addEventListener('click',()=>{document.querySelector('#pause').classList.add('hidden');game.restart();});
document.querySelector('#menuBtn').addEventListener('click',showMenu);
document.querySelector('#againBtn').addEventListener('click',()=>{document.querySelector('#result').classList.add('hidden');game.restart();});
document.querySelector('#resultMenuBtn').addEventListener('click',showMenu);
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&!gameRoot.classList.contains('hidden')){if(game.paused){document.querySelector('#pause').classList.add('hidden');game.resume();}else{game.pause();document.querySelector('#pause').classList.remove('hidden');}}});
document.querySelectorAll('[data-action]').forEach(b=>{const action=b.dataset.action;b.addEventListener('pointerdown',e=>{e.preventDefault();if(action==='fire')game?.setFiring(true);else game?.action(action);});b.addEventListener('pointerup',()=>{if(action==='fire')game?.setFiring(false);});b.addEventListener('pointercancel',()=>{if(action==='fire')game?.setFiring(false);});});
boot.classList.add('hidden');
