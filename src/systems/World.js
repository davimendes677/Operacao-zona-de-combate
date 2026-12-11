import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export class World{
 constructor(scene){this.scene=scene;scene.add(new THREE.HemisphereLight(0xc8d8d0,0x3a4335,2));const sun=new THREE.DirectionalLight(0xffe2bd,2.6);sun.position.set(-18,28,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-40;sun.shadow.camera.right=40;sun.shadow.camera.top=40;sun.shadow.camera.bottom=-40;scene.add(sun);this.materials={ground:new THREE.MeshStandardMaterial({color:0x59634b,roughness:1}),concrete:new THREE.MeshStandardMaterial({color:0x73776d,roughness:.9}),dark:new THREE.MeshStandardMaterial({color:0x303a35,roughness:.85}),sand:new THREE.MeshStandardMaterial({color:0x9b8c6c,roughness:1}),metal:new THREE.MeshStandardMaterial({color:0x49534d,metalness:.55,roughness:.65})};this.build();}
 box(x,y,z,sx,sy,sz,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;this.scene.add(m);return m;}
 build(){const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),this.materials.ground);ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;this.scene.add(ground);
 // perimeter walls and defensive structures
 for(let x=-32;x<=32;x+=16){this.box(x,2,-39,14,4,1,this.materials.concrete);this.box(x,2,23,14,4,1,this.materials.concrete);}
 for(let z=-30;z<=14;z+=14){this.box(-34,2,z,1,4,13,this.materials.concrete);this.box(34,2,z,1,4,13,this.materials.concrete);}
 const buildings=[[-17,-17,9,8,9],[17,-20,10,10,10],[-21,4,8,7,8],[21,5,9,8,7],[0,-31,13,7,5]];
 for(const [x,z,w,h,d] of buildings){this.box(x,h/2,z,w,h,d,this.materials.dark);this.box(x,h+.15,z,w+.4,.3,d+.4,this.materials.metal);for(let i=-1;i<=1;i++){this.box(x+i*w*.25,h*.55,z+d/2+.02,w*.09,h*.18,.08,this.materials.sand);}}
 // shipping containers
 for(let i=0;i<5;i++){const x=-12+i*6;this.box(x,1.25,9,5,2.5,2.3,i%2?this.materials.metal:this.materials.dark);for(let k=-2;k<=2;k++)this.box(x+k*.8,1.25,10.17,.035,2.1,.03,this.materials.concrete);}
 // barricades and cover
 for(let i=0;i<9;i++){const x=-25+(i%3)*25,z=-7+Math.floor(i/3)*9;this.box(x,.65,z,4,1.3,1.1,this.materials.sand);}
 // scattered rocks, crates, lamp posts
 for(let i=0;i<30;i++){const x=Math.sin(i*13.4)*29,z=Math.cos(i*8.7)*32;this.box(x,.45,z,.7+((i%3)*.3),.9,.7,this.materials.dark);}
 for(const x of [-28,28]){const pole=this.box(x,5,-10,.16,10,.16,this.materials.metal);const lamp=new THREE.PointLight(0xffdba2,1.2,18);lamp.position.set(x,9,-10);this.scene.add(lamp);}
 }}
}