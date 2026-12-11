import { Game } from './systems/Game.js';
import { Menu } from './systems/Menu.js';
import { Input } from './systems/Input.js';
import { AudioSystem } from './systems/Audio.js';
const audio=new AudioSystem();const game=new Game(document.querySelector('#game'),audio);const input=new Input(game);const menu=new Menu(game,audio);
window.addEventListener('resize',()=>game.resize());document.addEventListener('contextmenu',e=>e.preventDefault());
menu.init();game.resize();