import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export const WEAPONS=[
{name:'Fuzil de assalto',kind:'rifle',damage:28,rate:170,mag:30,reserve:120,spread:.018},
{name:'Submetralhadora',kind:'smg',damage:18,rate:85,mag:35,reserve:140,spread:.035},
{name:'Espingarda',kind:'shotgun',damage:13,rate:700,mag:8,reserve:40,spread:.12,pellets:8},
{name:'Rifle de precisão',kind:'sniper',damage:100,rate:900,mag:5,reserve:25,spread:.002},
{name:'Pistola',kind:'pistol',damage:25,rate:300,mag:15,reserve:60,spread:.025}];
export class Weapon{
constructor(scene,camera,audio){this.scene=scene;this.camera=camera;this.audio=audio;this.index=0;this.last=0;this.reloadUntil=0;this.recoil=0;this.flashUntil=0;this.aiming=false;this.ammo=WEAPONS.map(w=>({mag:w.mag,reserve:w.reserve}));this.group=new THREE.Group();camera.add(this.group);this.buildModel();}
mat(c,m=.2,r=.6){return new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});}
box(p,m,x,y,z,sx,sy,sz,rx=0){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;p.add(o);return o;}
cyl(p,m,x,y,z,r,len){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),m);o.position.set(x,y,z);o.rotation.x=Math.PI/2;o.castShadow=true;p.add(o);return o;}
buildModel(){
this.group.clear();const k=this.data.kind,g=this.group;
const metal=this.mat(0x454b48,.9,.25),black=this.mat(0x171d1b,.45,.38),poly=this.mat(0x384238,.08,.82),rubber=this.mat(0x202622,.02,.95),olive=this.mat(0x59644c,.2,.7),glass=this.mat(0x82aaa0,.65,.15);
const pistol=k==='pistol',sniper=k==='sniper',shotgun=k==='shotgun',smg=k==='smg';
const y=-.29,z=sniper?-.76:shotgun?-.65:smg?-.56:pistol?-.48:-.62;
const bodyLen=sniper?1.08:shotgun?.9:smg?.64:pistol?.43:.78;
this.box(g,poly,.32,y,z,pistol?.15:.18,.16,bodyLen);
this.box(g,metal,.32,y+.085,z-.03,pistol?.14:.16,.035,bodyLen*.78);
this.box(g,black,.32,y-.09,z+.02,.16,.035,bodyLen*.68);
// Barrel and muzzle brake
const barrel=sniper?1.05:shotgun?.78:smg?.42:pistol?.27:.66;
this.cyl(g,metal,.32,y+.015,z-bodyLen/2-barrel/2, .029,barrel);
this.cyl(g,black,.32,y+.015,z-bodyLen/2-barrel-.045,.045,.11);
// Foregrip and heat vents
this.box(g,black,.32,y-.16,z-bodyLen*.24,.19,.13,bodyLen*.38);
for(let i=0;i<6;i++)this.box(g,metal,.32,y+.095,z-bodyLen*.42+i*.065,.19,.018,.026);
// Magazine or pistol grip
if(pistol){this.box(g,rubber,.32,y-.23,z+.09,.13,.3,.16,-.16);this.box(g,metal,.32,y-.39,z+.09,.11,.025,.15);}
else{const h=shotgun?.34:sniper?.3:smg?.28:.4,w=smg?.13:.12;this.box(g,rubber,.32,y-h/2-.09,z+.04,w,h,.2,shotgun?-.07:0);this.box(g,metal,.32,y-h-.12,z+.04,w*.8,.035,.2);for(let i=0;i<4;i++)this.box(g,black,.32,y-h+.04+i*.065,z+.145,w*.7,.016,.012);}
// Stock
if(!pistol){const sl=sniper?.45:smg?.23:shotgun?.3:.36;this.box(g,olive,.32,y,z+bodyLen/2+sl/2-.03,.15,.15,sl);this.box(g,black,.32,y,z+bodyLen/2+sl-.035,.19,.2,.075);}
// Trigger, receiver controls and ejection port
this.box(g,black,.32,y-.13,z+.13,.095,.12,.13);
this.box(g,metal,.32,y+.11,z+.04,.1,.025,.16);
this.box(g,black,.32,y+.13,z-.12,.055,.012,.12);
// Top rail and different optics
this.box(g,metal,.32,y+.145,z,.11,.025,bodyLen*.82);
if(sniper){this.box(g,black,.32,y+.25,z-.12,.13,.17,.34);this.cyl(g,metal,.32,y+.25,z-.34,.07,.18);this.cyl(g,metal,.32,y+.25,z+.09,.07,.18);this.cyl(g,glass,.32,y+.25,z-.435,.055,.014);this.box(g,black,.32,y-.34,z-.28,.04,.24,.04);this.box(g,black,.32,y-.34,z-.01,.04,.24,.04);}
else if(!pistol){this.box(g,black,.32,y+.235,z-.1,.13,.13,.2);this.box(g,glass,.32,y+.235,z-.205,.1,.075,.014);this.box(g,metal,.32,y+.19,z+.27,.045,.08,.045);this.box(g,metal,.32,y+.19,z-.3,.045,.08,.045);}
else{this.box(g,metal,.32,y+.17,z-.1,.04,.065,.05);}
// weapon-specific geometry
if(shotgun){this.box(g,olive,.32,y-.13,z-.22,.2,.14,.31);this.cyl(g,metal,.255,y+.015,z-bodyLen/2-barrel/2,.018,barrel*.9);}
if(smg){this.box(g,black,.32,y-.2,z-.1,.1,.18,.14);this.box(g,olive,.32,y+.19,z-.13,.14,.055,.22);}
if(k==='rifle'){this.box(g,olive,.32,y-.19,z-.23,.12,.17,.17);for(let i=0;i<4;i++)this.box(g,metal,.32,y-.02,z-.27-i*.07,.21,.025,.025);}
for(const s of [-1,1]){const screw=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.014,8),metal);screw.position.set(.32+s*.094,y+.025,z+.04);screw.rotation.z=Math.PI/2;g.add(screw);this.box(g,black,.32+s*.09,y-.045,z+.19,.012,.07,.09);}
this.muzzleFlash=new THREE.Mesh(new THREE.ConeGeometry(.075,.28,8),new THREE.MeshBasicMaterial({color:0xffbd58}));this.muzzleFlash.position.set(.32,y+.015,z-bodyLen/2-barrel-.12);this.muzzleFlash.rotation.x=Math.PI/2;this.muzzleFlash.visible=false;g.add(this.muzzleFlash);
this.flashLight=new THREE.PointLight(0xffb45c,0,2.2);this.flashLight.position.copy(this.muzzleFlash.position);g.add(this.flashLight);
this.group.position.set(0,0,0);this.group.rotation.set(0,0,0);
}
get data(){return WEAPONS[this.index];}get ammoNow(){return this.ammo[this.index];}
select(i){this.index=(i+WEAPONS.length)%WEAPONS.length;this.recoil=0;this.reloadUntil=0;this.buildModel();}
next(){this.select(this.index+1);}
setAiming(v){this.aiming=!!v;}
update(now){this.recoil=THREE.MathUtils.damp(this.recoil,0,15,1/60);this.group.position.set(this.aiming?-.12:0,this.aiming?.015:0,this.recoil+(this.aiming?-.13:0));this.group.rotation.x=-this.recoil*.8;const flash=now<this.flashUntil;this.muzzleFlash.visible=flash;this.flashLight.intensity=flash?2.8:0;}
fire(now,shoot){const w=this.data,a=this.ammoNow;if(now-this.last<w.rate||a.mag<=0||now<this.reloadUntil)return false;this.last=now;a.mag--;this.recoil=Math.min(this.recoil+.075,.19);this.flashUntil=now+48;this.audio.shot(w.kind);const origin=this.camera.getWorldPosition(new THREE.Vector3()),dir=new THREE.Vector3();this.camera.getWorldDirection(dir);for(let i=0;i<(w.pellets||1);i++){const d=dir.clone().add(new THREE.Vector3((Math.random()-.5)*w.spread,(Math.random()-.5)*w.spread,0)).normalize();shoot(origin,d,w.damage);}return true;}
reload(now){const a=this.ammoNow,w=this.data;if(a.mag===w.mag||a.reserve<=0||now<this.reloadUntil)return;this.reloadUntil=now+1350;this.audio.reload();const index=this.index;setTimeout(()=>{if(this.index!==index)return;const current=this.ammoNow,need=this.data.mag-current.mag,take=Math.min(need,current.reserve);current.mag+=take;current.reserve-=take;},1350);}
}