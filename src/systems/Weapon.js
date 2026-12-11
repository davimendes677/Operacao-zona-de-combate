import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export class Weapon{
 constructor(camera){this.camera=camera;this.group=new THREE.Group();const metal=new THREE.MeshStandardMaterial({color:0x252c29,metalness:.72,roughness:.38});const polymer=new THREE.MeshStandardMaterial({color:0x333b32,roughness:.8});this.part(.32,-.27,-.65,.16,.16,.72,metal);this.part(.32,-.34,-.38,.19,.22,.3,polymer);this.part(.32,-.44,-.6,.12,.25,.16,polymer);this.part(.32,-.25,-1.04,.07,.07,.65,metal);this.part(.32,-.17,-.57,.08,.06,.25,metal);camera.add(this.group);this.cooldown=0;this.flash=0;this.light=new THREE.PointLight(0xffd18a,0,3);this.light.position.set(.32,-.24,-1.2);camera.add(this.light);}
 part(x,y,z,sx,sy,sz,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);this.group.add(m);}
 fire(){if(this.cooldown>0)return;this.cooldown=.13;this.flash=.055;this.light.intensity=3;this.group.position.z=-.07;setTimeout(()=>{this.group.position.z=0;this.light.intensity=0;},65);}
 update(dt){this.cooldown=Math.max(0,this.cooldown-dt);}
}