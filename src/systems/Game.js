import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {World} from './World.js?v=20261211-4';import {Player} from './Player.js?v=20261211-4';import {Weapon,WEAPONS} from './Weapon.js?v=20261211-4';import {Enemy} from './Enemy.js?v=20261211-4';
export class Game{
constructor(canvas,audio){this.canvas=canvas;this.audio=audio;this.renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.renderer.shadowMap.enabled=false;this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x657064);this.camera=new THREE.PerspectiveCamera(75,1,.1,150);this.camera.position.set(0,1.7,8);this.scene.add(this.camera);this.scene.add(new THREE.HemisphereLight(0xdde5d1,0x34392c,2));const sun=new THREE.DirectionalLight(0xffedce,2.1);sun.position.set(-18,30,14);sun.castShadow=false;this.scene.add(sun);this.world=new World(this.scene);this.starting=false;this.phase='menu';this.menuBackdrop=new THREE.Group();this.scene.add(this.menuBackdrop);const bm=new THREE.MeshStandardMaterial({color:0x424b3a,roughness:.95}),bd=new THREE.MeshStandardMaterial({color:0x252e27,roughness:.8});const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),bm);floor.rotation.x=-Math.PI/2;floor.position.y=-.35;this.menuBackdrop.add(floor);for(let i=0;i<9;i++){const h=4+(i%4)*2.5,building=new THREE.Mesh(new THREE.BoxGeometry(5,h,5),bd);building.position.set((i%3-1)*13-9,h/2-0.3,-12-Math.floor(i/3)*14);this.menuBackdrop.add(building);}const mast=new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,8,7),bm);mast.position.set(8,4,-10);this.menuBackdrop.add(mast);this.player=null;this.weapon=null;this.running=false;this.paused=false;this.options={map:'urban',mode:'bots',difficulty:'normal'};this.kills=0;this.last=0;try{this.settings=JSON.parse(localStorage.getItem('opzc-settings')||'{}');}catch{this.settings={};}this.mobileMove={x:0,y:0};this.animate=this.animate.bind(this);requestAnimationFrame(this.animate);this.applySettings(this.settings);}
resize(){const w=innerWidth,h=innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
applySettings(s){this.settings={...this.settings,...s};const q=this.settings.quality||'low';this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,q==='high'?1.7:q==='medium'?1.3:1));this.renderer.shadowMap.enabled=!!this.settings.shadows&&q==='high';}
async start(options=this.options){
if(this.starting)return;
this.starting=true;
this.options={map:['urban','base','desert'].includes(options?.map)?options.map:'urban',mode:['training','bots','tdm'].includes(options?.mode)?options.mode:'bots',difficulty:['easy','normal','hard'].includes(options?.difficulty)?options.difficulty:'normal'};
options=this.options;this.running=false;this.paused=false;this.kills=0;this.phase='preparando interface';
const loading=document.querySelector('#loading'),bar=document.querySelector('#progress'),label=document.querySelector('#progress-text');
const step=async(n,msg)=>{this.phase=msg;document.querySelector('#loading-title').textContent=msg;bar.style.width=n+'%';label.textContent=n+'%';await new Promise(r=>setTimeout(r,35));};
try{
document.querySelector('#menu').classList.add('hidden');document.querySelector('#panel').classList.add('hidden');document.querySelector('#pause-screen').classList.add('hidden');document.querySelector('#hud').classList.add('hidden');document.querySelector('#touch').classList.add('hidden');loading.classList.remove('hidden');
await step(10,'LIMPANDO PARTIDA ANTERIOR');
if(this.world?.dispose)this.world.dispose();else if(this.world?.clear)this.world.clear();
if(this.weapon){this.weapon.group.removeFromParent();this.weapon=null;}this.player=null;
await step(24,'INICIALIZANDO AMBIENTE');
const world=new World(this.scene);
if(!world||typeof world.build!=='function')throw new Error('World foi carregado sem o método build(). Verifique a versão dos módulos.');
this.world=world;world.build(options.map);
await step(48,'CONSTRUINDO MAPA');
this.player=new Player(this.camera,world);
this.weapon=new Weapon(this.scene,this.camera,this.audio);
await step(70,'PREPARANDO ARMAMENTO');
if(options.mode!=='training')world.spawnEnemies(Enemy,options.mode==='tdm'?8:6,options.difficulty);
await step(88,'POSICIONANDO UNIDADE');
this.updateHud();
await step(100,'OPERAÇÃO PRONTA');
loading.classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');document.querySelector('#touch').classList.remove('hidden');
this.menuBackdrop.visible=false;this.running=true;this.paused=false;this.phase='partida';this.audio.unlock();
this.toast(options.mode==='training'?'TREINAMENTO INICIADO':'MISSÃO INICIADA');
}catch(e){
console.error('[OPZC] Falha na etapa:',this.phase,e);
this.running=false;this.paused=false;this.player=null;
try{this.world?.dispose?.();}catch(cleanupError){console.error('[OPZC] Falha na limpeza:',cleanupError);}
this.weapon?.group?.removeFromParent();this.weapon=null;
loading.classList.add('hidden');document.querySelector('#hud').classList.add('hidden');document.querySelector('#touch').classList.add('hidden');document.querySelector('#panel').classList.add('hidden');document.querySelector('#pause-screen').classList.add('hidden');document.querySelector('#menu').classList.remove('hidden');this.menuBackdrop.visible=true;
window.__opzcShowError?.('Iniciar partida ('+this.phase+')',e);
this.toast('Falha ao iniciar: '+(e?.message||String(e)));
}finally{this.starting=false;}
}
animate(now){requestAnimationFrame(this.animate);const dt=Math.min((now-this.last)/1000||0,.04);this.last=now;if(this.running&&!this.paused)this.update(dt,now);else if(!this.running)this.menuBackdrop.rotation.y=Math.sin(now*.0002)*.025;this.renderer.render(this.scene,this.camera);}
update(dt,now){const keys=window.__opzcInput?.keys||{};let x=(keys.KeyD?1:0)-(keys.KeyA?1:0),y=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);x+=this.mobileMove.x;y+=this.mobileMove.y;this.player.move({x,y},dt);for(const e of this.world.enemies){if(!e.alive)continue;e.update(dt,this.player,now,()=>{if(Math.random()<(this.options.difficulty==='hard'?.32:.13)){this.player.damage(this.options.difficulty==='hard'?13:7);this.audio.hit();this.updateHud();if(this.player.health<=0)this.end(false);}});}this.weapon.group.visible=true;}
look(dx,dy){if(!this.player||!this.running||this.paused)return;this.player.look(dx,dy,this.settings.sensitivity||1);}
fire(){if(!this.running||this.paused||!this.weapon)return;const fired=this.weapon.fire(performance.now(),(origin,dir,damage)=>{const ray=new THREE.Raycaster(origin,dir,0,70);const targets=this.world.enemies.filter(e=>e.alive).map(e=>e.group.children[0]);const hits=ray.intersectObjects(targets,false);if(hits.length){const obj=hits[0].object;const enemy=this.world.enemies.find(e=>e.group===obj.parent);if(enemy&&enemy.damage(damage)){this.kills++;this.updateHud();if(this.options.mode==='training')return;if(this.world.enemies.every(e=>!e.alive))this.end(true);}}});if(fired)this.updateHud();}
reload(){if(this.weapon){this.weapon.reload(performance.now());setTimeout(()=>this.updateHud(),1400);}}
selectWeapon(i){if(this.weapon&&i>=0&&i<WEAPONS.length){this.weapon.select(i);this.updateHud();}}
nextWeapon(){if(this.weapon){this.weapon.next();this.updateHud();}}
updateHud(){if(!this.player||!this.weapon)return;const a=this.weapon.ammoNow;document.querySelector('#health').textContent=this.player.health;document.querySelector('#health-bar').style.width=this.player.health+'%';document.querySelector('#mag').textContent=a.mag;document.querySelector('#reserve').textContent=a.reserve;document.querySelector('#weapon-name').textContent=this.weapon.data.name.toUpperCase();document.querySelector('#kills').textContent=this.kills;document.querySelector('#map-name').textContent=({urban:'ZONA URBANA',base:'BASE MILITAR',desert:'DESERTO'})[this.options.map];}
togglePause(){if(!this.running)return;if(this.paused)this.resume();else{this.paused=true;document.querySelector('#pause-screen').classList.remove('hidden');document.exitPointerLock?.();}}
resume(){this.paused=false;document.querySelector('#pause-screen').classList.add('hidden');}
end(win){this.running=false;this.paused=true;document.querySelector('#pause-screen').classList.remove('hidden');const card=document.querySelector('#pause-screen .panel-card');card.innerHTML='<div class="eyebrow">RESULTADO DA OPERAÇÃO</div><h2>'+(win?'VITÓRIA':'MISSÃO ENCERRADA')+'</h2><p>ELIMINAÇÕES: '+this.kills+'</p><button id="again" class="primary">JOGAR NOVAMENTE</button><button id="end-menu">VOLTAR AO MENU</button>';document.querySelector('#again').onclick=()=>this.start(this.options);document.querySelector('#end-menu').onclick=()=>this.toMenu();}
toMenu(){this.starting=false;this.running=false;this.paused=false;this.menuBackdrop.visible=true;document.querySelector('#pause-screen').classList.add('hidden');document.querySelector('#hud').classList.add('hidden');document.querySelector('#touch').classList.add('hidden');document.querySelector('#menu').classList.remove('hidden');this.world?.clear?.();this.weapon?.group.removeFromParent();this.weapon=null;this.player=null;document.querySelector('#pause-screen .panel-card').innerHTML='<div class="eyebrow">OPERAÇÃO EM PAUSA</div><h2>PAUSADO</h2><button id="resume" class="primary">CONTINUAR</button><button id="restart">REINICIAR MISSÃO</button><button id="quit">VOLTAR AO MENU</button>';document.querySelector('#resume').onclick=()=>this.resume();document.querySelector('#restart').onclick=()=>this.start(this.options);document.querySelector('#quit').onclick=()=>this.toMenu();}
toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.remove('hidden');setTimeout(()=>t.classList.add('hidden'),1800);}
}