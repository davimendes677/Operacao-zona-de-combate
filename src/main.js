import { Game } from './systems/Game.js?v=20261211-3';
import { Menu } from './systems/Menu.js?v=20261211-3';
import { Input } from './systems/Input.js?v=20261211-3';
import { AudioSystem } from './systems/Audio.js?v=20261211-3';
const audio=new AudioSystem();const game=new Game(document.querySelector('#game'),audio);const input=new Input(game);const menu=new Menu(game,audio);
window.addEventListener('resize',()=>game.resize());document.addEventListener('contextmenu',e=>e.preventDefault());
menu.init();game.resize();