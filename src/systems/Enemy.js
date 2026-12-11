import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export class Enemy{
constructor(scene,x,z,team=1,difficulty='normal'){
 this.scene=scene;this.team=team;this.health=100;this.alive=true;this.speed=difficulty==='hard'?3.4:difficulty==='easy'?1.9:2.7;this.lastShot=0;this.lastStrafe=0;this.strafe=1;this.group=new THREE.Group();
 const cloth=new THREE.MeshStandardMaterial({color:team===1?0x58664a:0x3e4c5a,roughness:.95}),skin=new THREE.MeshStandardMaterial({color:0x98765b,roughness:.9}),dark=new THREE.MeshStandardMaterial({color:0x202722,roughness:.88}),vest=new THREE.MeshStandardMaterial({color:0x303a32,roughness:.9}),metal=new THREE.MeshStandardMaterial({color:0x343c38,metalness:.45,roughness:.48});
 const part=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;this.group.add(m);return m;};
 part(new THREE.CapsuleGeometry(.31,.64,5,9),cloth,0,1.18,0);part(new THREE.BoxGeometry(.52,.58,.23),vest,0,1.2,.2);
 part(new THREE.BoxGeometry(.18,.2,.14),dark,-.17,1.28,.34);part(new THREE.BoxGeometry(.18,.2,.14),dark,.17,1.28,.34);
 part(new THREE.SphereGeometry(.2,12,10),skin,0,1.68,0);part(new THREE.SphereGeometry(.245,12,8,0,Math.PI*2,0,Math.PI/2),dark,0,1.78,0);part(new THREE.BoxGeometry(.37,.08,.27),dark,0,1.67,.15);
 part(new THREE.BoxGeometry(.42,.55,.22),dark,0,1.18,-.22);
 this.leftArm=part(new THREE.CapsuleGeometry(.105,.48,4,7),cloth,-.4,1.23,.05);this.rightArm=part(new THREE.CapsuleGeometry(.105,.48,4,7),cloth,.4,1.23,.05);
 this.leftArm.rotation.z=-.32;this.rightArm.rotation.z=.32;
 this.leftLeg=part(new THREE.CapsuleGeometry(.13,.48,4,7),dark,-.16,.48,0);this.rightLeg=part(new THREE.CapsuleGeometry(.13,.48,4,7),dark,.16,.48,0);
 part(new THREE.BoxGeometry(.12,.12,.72),metal,.31,1.08,.43);part(new THREE.BoxGeometry(.14,.22,.16),dark,.31,.91,.49);
 this.group.position.set(x,0,z);scene.add(this.group);
 this.healthBar=new THREE.Group();const bg=new THREE.Mesh(new THREE.PlaneGeometry(.85,.09),new THREE.MeshBasicMaterial({color:0x242b25,side:THREE.DoubleSide}));const fg=new THREE.Mesh(new THREE.PlaneGeometry(.8,.055),new THREE.MeshBasicMaterial({color:0xd05b43,side:THREE.DoubleSide}));fg.position.z=.006;this.healthBar.add(bg,fg);this.healthFill=fg;this.healthBar.position.set(0,2.35,0);this.group.add(this.healthBar);
}
update(dt,player,now,onShoot){
 if(!this.alive)return;const p=this.group.position,dist=p.distanceTo(player.position);this.healthBar.quaternion.copy(player.camera.quaternion);
 if(dist<52){const dir=new THREE.Vector3(player.position.x-p.x,0,player.position.z-p.z);
  if(dist>10){dir.normalize();p.addScaledVector(dir,this.speed*dt);this.group.rotation.y=Math.atan2(dir.x,dir.z);const walk=Math.sin(now*.012);this.leftLeg.rotation.x=walk*.65;this.rightLeg.rotation.x=-walk*.65;this.leftArm.rotation.x=-walk*.45;this.rightArm.rotation.x=walk*.45;}
  else{this.group.rotation.y=Math.atan2(dir.x,dir.z);if(now-this.lastStrafe>1700){this.lastStrafe=now;this.strafe*=-1;}p.x+=Math.cos(now*.001)*this.strafe*dt*.65;p.z-=Math.sin(now*.001)*this.strafe*dt*.65;}
  if(dist<34&&now-this.lastShot>(this.speed>3?850:1100)){this.lastShot=now;onShoot(this);}
 }
}
damage(n){this.health-=n;this.healthFill.scale.x=Math.max(0,this.health/100);if(this.health<=0){this.alive=false;this.scene.remove(this.group);return true;}return false;}
}