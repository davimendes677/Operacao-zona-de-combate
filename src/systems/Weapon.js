import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export const WEAPONS=[
{name:'Fuzil de assalto',kind:'rifle',damage:28,rate:170,mag:30,reserve:120,spread:.018},
{name:'Submetralhadora',kind:'smg',damage:19,rate:95,mag:35,reserve:140,spread:.032},
{name:'Rifle de precisão',kind:'sniper',damage:100,rate:850,mag:5,reserve:25,spread:.002},
{name:'Faca de combate',kind:'melee',damage:100,rate:430,mag:0,reserve:0,spread:0}];
export class Weapon{
constructor(scene,camera,audio){this.scene=scene;this.camera=camera;this.audio=audio;this.index=0;this.last=0;this.reloadUntil=0;this.recoil=0;this.flashUntil=0;this.aiming=false;this.ammo=WEAPONS.map(w=>({mag:w.mag,reserve:w.reserve}));this.group=new THREE.Group();camera.add(this.group);this.buildModel();}
mat(c,m=.2,r=.6){return new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});}
box(p,m,x,y,z,sx,sy,sz,rx=0,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;p.add(o);return o;}
cyl(p,m,x,y,z,r,len,axis='z'){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,16),m);o.position.set(x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;else if(axis==='x')o.rotation.z=Math.PI/2;o.castShadow=true;p.add(o);return o;}
buildModel(){
this.group.clear();const k=this.data.kind,g=this.group;
const steel=this.mat(0x505854,.88,.26),dark=this.mat(0x151b19,.35,.42),poly=this.mat(0x343e35,.08,.86),rubber=this.mat(0x202521,.02,.96),olive=this.mat(0x626b4d,.18,.7),glass=this.mat(0x86b5ad,.72,.13),accent=this.mat(0x8b927c,.55,.4);
const y=-.29,z=k==='sniper'?-.78:k==='melee'?-.55:k==='smg'?-.57:k==='pistol'?-.47:-.64;
const pistol=k==='pistol',sniper=k==='sniper',shotgun=k==='shotgun',smg=k==='smg';
if(k==='melee'){this.box(g,rubber,.32,y-.12,z+.12,.11,.22,.18);this.box(g,steel,.32,y+.015,z-.25,.075,.055,.62);this.box(g,accent,.32,y+.015,z-.57,.09,.035,.16);this.box(g,dark,.32,y-.12,z+.2,.14,.18,.13);this.muzzleFlash=new THREE.Mesh(new THREE.ConeGeometry(.01,.01,3),new THREE.MeshBasicMaterial({color:0xffffff}));this.muzzleFlash.visible=false;g.add(this.muzzleFlash);this.flashLight=new THREE.PointLight(0xffffff,0,0);g.add(this.flashLight);this.group.position.set(0,0,0);return;}
const receiver=sniper?1.12:shotgun?.92:smg?.68:pistol?.44:.82;
const barrel=sniper?1.28:shotgun?.82:smg?.46:pistol?.29:.76;
const width=pistol?.14:.19;
this.box(g,poly,.32,y,z,width,.17,receiver);
this.box(g,steel,.32,y+.087,z-.035,width*.9,.035,receiver*.83);
this.box(g,dark,.32,y-.092,z+.025,width*.94,.035,receiver*.74);
this.box(g,dark,.32,y+.17,z-.015,width*.65,.035,receiver*.76);
this.cyl(g,steel,.32,y+.015,z-receiver/2-barrel/2,.035,barrel);
this.cyl(g,dark,.32,y+.015,z-receiver/2-barrel-.055,.052,.13);
this.cyl(g,accent,.32,y+.015,z-receiver/2-barrel-.13,.045,.035);
for(let i=0;i<7;i++){this.box(g,dark,.32,y+.115,z-receiver*.38+i*.07,.2,.018,.026);}
// Barrel shroud and vent slots
if(!pistol){this.box(g,poly,.32,y-.015,z-receiver*.24,.235,.18,receiver*.43);for(let i=0;i<5;i++)this.box(g,dark,.32,y+.08,z-receiver*.38+i*.075,.245,.022,.035);}
if(pistol){this.box(g,rubber,.32,y-.24,z+.08,.14,.31,.18,-.17);this.box(g,steel,.32,y-.405,z+.08,.12,.025,.16);this.box(g,dark,.32,y-.12,z+.2,.09,.09,.08);}
else{
 const magH=shotgun?.31:sniper?.34:smg?.29:.39,magW=smg?.14:.12;
 this.box(g,rubber,.32,y-magH/2-.1,z+.05,magW,magH,.22,shotgun?-.06:sniper?-.03:0);
 this.box(g,steel,.32,y-magH-.115,z+.05,magW*.86,.03,.21);
 for(let i=0;i<5;i++)this.box(g,dark,.32,y-magH+.025+i*.06,z+.165,magW*.68,.014,.014);
}
if(!pistol){
 const stock=sniper?.56:smg?.22:shotgun?.34:.4;
 this.box(g,olive,.32,y,z+receiver/2+stock/2-.03,.16,.16,stock);
 this.box(g,rubber,.32,y,z+receiver/2+stock-.04,.2,.22,.09);
 if(sniper){this.box(g,dark,.32,y-.14,z+receiver/2+.24,.16,.16,.2);this.box(g,steel,.32,y-.22,z+receiver/2+.24,.2,.04,.2);}
}
this.box(g,dark,.32,y-.13,z+.12,.105,.13,.14);
this.box(g,steel,.32,y+.115,z+.035,.105,.025,.17);
this.box(g,dark,.32,y+.14,z-.14,.065,.012,.13);
// Picatinny rail and optic profile
this.box(g,steel,.32,y+.145,z,.12,.025,receiver*.84);
if(sniper){
 this.box(g,dark,.32,y+.255,z-.12,.15,.18,.42);
 this.cyl(g,steel,.32,y+.255,z-.37,.082,.19);
 this.cyl(g,steel,.32,y+.255,z+.13,.082,.19);
 this.cyl(g,glass,.32,y+.255,z-.475,.06,.018);
 this.box(g,accent,.32,y+.255,z-.12,.025,.035,.2);
 this.box(g,dark,.32,y-.34,z-.28,.045,.24,.05);this.box(g,dark,.32,y-.34,z-.01,.045,.24,.05);
}else if(!pistol){
 this.box(g,dark,.32,y+.235,z-.105,.14,.14,.22);
 this.box(g,glass,.32,y+.235,z-.22,.105,.08,.018);
 this.box(g,steel,.32,y+.19,z+.28,.05,.09,.05);this.box(g,steel,.32,y+.19,z-.31,.05,.09,.05);
}
if(shotgun){this.cyl(g,steel,.255,y+.015,z-receiver/2-barrel/2,.021,barrel*.92);this.box(g,olive,.32,y-.15,z-.25,.22,.16,.35);this.cyl(g,dark,.32,y-.08,z-.15,.085,.28);}
if(smg){this.box(g,dark,.32,y-.19,z-.1,.11,.18,.15);this.box(g,olive,.32,y+.19,z-.13,.15,.055,.24);this.box(g,rubber,.32,y-.04,z+receiver/2+.13,.12,.23,.12);}
if(k==='rifle'){this.box(g,olive,.32,y-.19,z-.23,.13,.17,.18);for(let i=0;i<4;i++)this.box(g,steel,.32,y-.02,z-.28-i*.075,.22,.025,.025);}
for(const s of [-1,1]){this.cyl(g,steel,.32+s*.105,y+.025,z+.04,.014,.018,'x');this.box(g,dark,.32+s*.095,y-.045,z+.19,.012,.075,.1);}
this.box(g,accent,.32,y+.105,z+.2,.025,.055,.11);
this.muzzleFlash=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,9),new THREE.MeshBasicMaterial({color:0xffc06a}));this.muzzleFlash.position.set(.32,y+.015,z-receiver/2-barrel-.16);this.muzzleFlash.rotation.x=Math.PI/2;this.muzzleFlash.visible=false;g.add(this.muzzleFlash);
this.flashLight=new THREE.PointLight(0xffb45c,0,2.5);this.flashLight.position.copy(this.muzzleFlash.position);g.add(this.flashLight);
this.group.position.set(0,0,0);this.group.rotation.set(0,0,0);
}
get data(){return WEAPONS[this.index];}get ammoNow(){return this.ammo[this.index];}
select(i){this.index=(i+WEAPONS.length)%WEAPONS.length;this.recoil=0;this.reloadUntil=0;this.buildModel();}
next(){this.select(this.index+1);}setAiming(v){this.aiming=!!v;}
update(now){this.recoil=THREE.MathUtils.damp(this.recoil,0,15,1/60);this.group.position.set(this.aiming?-.12:0,this.aiming?.015:0,this.recoil+(this.aiming?-.13:0));this.group.rotation.x=-this.recoil*.8;const flash=now<this.flashUntil;this.muzzleFlash.visible=flash;this.flashLight.intensity=flash?2.8:0;}
fire(now,shoot){const w=this.data,a=this.ammoNow;if(now-this.last<w.rate||(w.kind!=='melee'&&a.mag<=0)||now<this.reloadUntil)return false;this.last=now;if(w.kind!=='melee')a.mag--;this.recoil=Math.min(this.recoil+.075,.19);this.flashUntil=now+48;this.audio.shot(w.kind);const origin=this.camera.getWorldPosition(new THREE.Vector3()),dir=new THREE.Vector3();this.camera.getWorldDirection(dir);for(let i=0;i<(w.pellets||1);i++){const d=dir.clone().add(new THREE.Vector3((Math.random()-.5)*w.spread,(Math.random()-.5)*w.spread,0)).normalize();shoot(origin,d,w.damage);}return true;}
reload(now){const a=this.ammoNow,w=this.data;if(w.kind==='melee'||a.mag===w.mag||a.reserve<=0||now<this.reloadUntil)return;this.reloadUntil=now+1350;this.audio.reload();const index=this.index;setTimeout(()=>{if(this.index!==index)return;const current=this.ammoNow,need=this.data.mag-current.mag,take=Math.min(need,current.reserve);current.mag+=take;current.reserve-=take;},1350);}
}
