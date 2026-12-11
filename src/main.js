import { Game } from './systems/Game.js?v=20261211-10';
import { Menu } from './systems/Menu.js?v=20261211-10';
import { Input } from './systems/Input.js?v=20261211-10';
import { AudioSystem } from './systems/Audio.js?v=20261211-10';

try {
  const audio = new AudioSystem();
  const canvas = document.querySelector('#game');
  if (!canvas) throw new Error('Canvas #game não encontrado no HTML.');
  const game = new Game(canvas, audio);
  new Input(game);
  const menu = new Menu(game, audio);
  window.addEventListener('resize', () => game.resize());
  document.addEventListener('contextmenu', e => e.preventDefault());
  menu.init();
  game.resize();
  window.__opzcGame = game;
} catch (error) {
  console.error('[OPZC] Falha ao inicializar:', error);
  window.__opzcShowError?.('Inicialização do jogo', error);
}