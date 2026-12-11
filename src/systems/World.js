import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class World {
  constructor(scene) {
    this.scene=scene; this.bounds=58; this.obstacles=[]; this.enemies=[];
    this.group=new THREE.Group(); scene.add(this.group); this.materials={};
  }
  mat(name,color,roughness=.82,metalness=0){if(!this.materials[name])this.materials[name]=new THREE.MeshStandardMaterial({color,roughness,metalness});return this.materials[name];}
  mesh(geometry,material,x,y,z,cast=true){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;this.group.add(m);return m;}
  box(x,y,z,sx,sy,sz,material,collide=false){const m=this.mesh(new THREE.BoxGeometry(sx,sy,sz),material,x,y,z);if(collide)this.obstacles.push(new THREE.Box3().setFromObject(m));return m;}
  cylinder(x,y,z,rt,rb,h,material,sides=10){return this.mesh(new THREE.CylinderGeometry(rt,rb,h,sides),material,x,y,z);}
  sphere(x,y,z,sx,sy,sz,material){const m=this.mesh(new THREE.SphereGeometry(1,9,7),material,x,y,z);m.scale.set(sx,sy,sz);return m;}
  ground(type){
    const palette={urban:0x454a45,base:0x555c51,desert:0xb49a70};
    this.mesh(new THREE.PlaneGeometry(180,180),this.mat('terrain'+type,palette[type]),0,-.34,0,false).rotation.x=-Math.PI/2;
    const patch=this.mat('soilPatch'+type,type==='desert'?0x9d825c:type==='urban'?0x55564e:0x68705c);
    for(let i=0;i<85;i++){const x=Math.sin(i*12.73)*49,z=Math.cos(i*8.31)*49;if(Math.abs(x)<8&&Math.abs(z)<8)continue;const p=this.mesh(new THREE.CircleGeometry(.7+(i%5)*.34,7),patch,x,-.325,z,false);p.rotation.x=-Math.PI/2;p.scale.set(1.8+(i%3),.8+(i%2),1);}
    if(type==='desert')for(let i=0;i<18;i++){const x=Math.sin(i*7.3)*44,z=Math.cos(i*5.8)*44;const dune=this.mesh(new THREE.SphereGeometry(1,12,7),this.mat('dune',0xc1a77b),x,-.55,z,false);dune.scale.set(7,.65,3.5);}
  }
  road(type){
    const asphalt=this.mat('asphalt'+type,type==='desert'?0x756a57:0x242a29,.98);
    const stripe=this.mat('roadStripe',0xd4cfb5,.8),curb=this.mat('curb'+type,type==='desert'?0x9a8668:0x777d73);
    this.box(0,-.055,0,14,.08,110,asphalt);this.box(0,-.054,0,110,.08,11,asphalt);
    for(let z=-49;z<50;z+=7)this.box(0,-.006,z,.16,.018,3.1,stripe);
    for(let x=-49;x<50;x+=7)this.box(x,-.006,0,3.1,.018,.16,stripe);
    for(const s of [-1,1]){this.box(s*7.25,.02,0,.42,.16,110,curb);this.box(0,.02,s*5.75,110,.16,.42,curb);}
    const crack=this.mat('roadCrack',0x171b1a);
    for(let i=0;i<17;i++){const x=Math.sin(i*5.2)*5.5,z=Math.cos(i*3.7)*38;const c=this.box(x,.002,z,.025,.012,1.1+(i%3)*.5,crack);c.rotation.y=(i%2)*.65;}
    for(let i=-1;i<=1;i++)this.box(i*1.25,.008,0,.08,.018,4.5,stripe);
  }
  building(x,z,w,d,h,palette='urban',style=0){
    const colors=palette==='desert'?[0xb99b70,0xcbb58f,0x8e7658]:palette==='base'?[0x586653,0x707b68,0x414d43]:[0x646b68,0x777b75,0x8a8274];
    const wall=this.mat('wall'+palette+style,colors[style%colors.length],.94),trim=this.mat('trim'+palette,0x343c39,.72,.18);
    const glass=this.mat('glass'+palette,0x30464a,.22,.42),roof=this.mat('roof'+palette,palette==='desert'?0x66533f:0x303a36,.88,.12);
    this.box(x,h/2,z,w,h,d,wall,true);
    this.box(x,h+.13,z,w+.5,.26,d+.5,roof);
    const front=z+d/2+.07;
    this.box(x,.2,front,w,.4,.13,trim);
    const floors=Math.max(1,Math.floor(h/2.8)),cols=Math.max(2,Math.floor(w/2.5));
    for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){
      const wx=x-w/2+(i+.5)*w/cols,wy=1.35+f*2.55;if(wy>h-.6)continue;
      this.box(wx,wy,front,.98,1.16,.12,trim);
      this.box(wx,wy,front+.075,.78,.91,.035,glass);
      this.box(wx,wy-.62,front+.14,1.08,.1,.28,trim);
      if((i+f+style)%3===0){this.box(wx,wy+.62,front+.18,.84,.08,.18,roof);this.box(wx,wy+.91,front+.18,.84,.08,.18,trim);}
    }
    const doorX=x+(style%2?-.28:.28);
    this.box(doorX,1.05,front+.1,.9,2.1,.16,roof);
    this.box(doorX+.26,1.05,front+.2,.035,.12,.025,this.mat('doorHandle',0xd0b47a,.45,.7));
    this.box(x,h*.56,z-d/2-.07,w,h*.86,.13,trim);
    for(const side of [-1,1])this.box(x+side*(w/2+.08),h*.53,z,.16,h*.92,d+.18,trim);
    if(h>5){for(let i=0;i<Math.max(1,Math.floor(w/5));i++){const ax=x-w/2+1.5+i*4.5;this.box(ax,h+.52,z,.9,.55,.85,trim);this.box(ax,h+.83,z,.55,.12,.55,roof);}}
    if(style===1||palette==='urban'){
      this.box(x,2.9,front+.55,w*.72,.16,.95,roof);
      for(let i=0;i<5;i++)this.box(x-w*.32+i*w*.16,2.55,front+.92,.07,.62,.07,trim);
    }
    if(style===2){for(let i=0;i<3;i++)this.box(x-w*.34+i*w*.34,h*.45,front+.28,.12,.9,.12,roof);}
  }
  container(x,z,color=0x45584a){
    const body=this.mat('container'+color,color,.72,.28),rib=this.mat('containerRib',0x26312c,.65,.4);
    this.box(x,1.35,z,7,2.7,2.7,body,true);
    for(let i=-3;i<=3;i++){this.box(x+i*.92,1.35,z+1.39,.07,2.55,.09,rib);this.box(x+i*.92,1.35,z-1.39,.07,2.55,.09,rib);}
    this.box(x,2.74,z,7.1,.08,2.8,rib);this.box(x,1.3,z+1.43,1.4,2.3,.05,this.mat('containerDoor',0x303b34));
  }
  sandbags(x,z,count=5,rows=1){const bag=this.mat('sandbag',0x898064);for(let r=0;r<rows;r++)for(let i=0;i<count;i++){const m=this.mesh(new THREE.BoxGeometry(1.05,.42,.55),bag,x+i*.92+(r%2)*.4,.25+r*.4,z);m.rotation.y=(i%2?.035:-.035);}}
  tree(x,z,desert=false){const bark=this.mat('bark',0x514332),leaf=this.mat('leaf'+desert,desert?0x77754b:0x304b35);this.cylinder(x,.95,z,.18,.27,1.9,bark,7);if(desert){const c=this.sphere(x,2.3,z,1.3,.85,1.2,leaf);}else{this.mesh(new THREE.ConeGeometry(1.35,3.1,8),leaf,x,2.8,z);this.mesh(new THREE.ConeGeometry(1.05,2.5,8),leaf,x,3.8,z);}}
  lamp(x,z){const metal=this.mat('lampMetal',0x303a37,.38,.68),glow=this.mat('lampGlow',0xe6d6a5,.35,.1);this.cylinder(x,3.4,z,.07,.11,6.8,metal,8);this.box(x+.75,6.55,z,1.5,.08,.1,metal);this.box(x+1.35,6.4,z,.42,.16,.35,glow);}
  crate(x,z,size=1,color=0x5b604b){const wood=this.mat('crate'+color,color,.9),edge=this.mat('crateEdge',0x282e27,.8);this.box(x,size/2,z,size,size,size,wood,true);for(const s of [-1,1]){this.box(x+s*size*.34,size/2,z+size*.51,.07,size*.88,.06,edge);this.box(x,size/2,z+s*size*.34,size*.88,.07,.06,edge);}this.box(x,size+.025,z,size+.08,.06,size+.08,edge);}
  barrel(x,z,color=0x59614e){const m=this.mat('barrel'+color,color,.68,.4),edge=this.mat('barrelBand',0x252c29,.48,.6);this.cylinder(x,.62,z,.43,.43,1.24,m,12);for(const y of [.28,.9])this.cylinder(x,y,z,.445,.445,.075,edge,12);this.box(x,.08,z,.72,.1,.72,edge);}
  fence(x,z,length,axis='x'){const metal=this.mat('fenceMetal',0x414a43,.5,.65),wire=this.mat('fenceWire',0x68716a,.75,.5);const count=Math.floor(length/3);for(let i=0;i<=count;i++){const p=i*length/count;this.box(axis==='x'?x-length/2+p:x,.0+1.25,axis==='x'?z:z-length/2+p,.13,2.5,.13,metal);}for(const y of [.45,1.2,2.0])this.box(x,y,z,axis==='x'?length:.06,.055,axis==='x'?.06:length,wire);for(let i=0;i<count;i++){const p=(i+.5)*length/count;this.box(axis==='x'?x-length/2+p:x,1.25,axis==='x'?z:z-length/2+p,axis==='x'?.045:.045,2.35,axis==='x'? .045:.045,wire);}}
  vehicle(x,z,rotation=0){
    const g=new THREE.Group(),olive=this.mat('vehicleOlive',0x46513d,.68,.35),metal=this.mat('vehicleMetal',0x272f2c,.45,.65),glass=this.mat('vehicleGlass',0x344c51,.2,.55),rubber=this.mat('tire',0x151917,.98);
    const part=(geo,mat,px,py,pz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
    part(new THREE.BoxGeometry(4.4,1.05,2.2),olive,0,.9,0);part(new THREE.BoxGeometry(2.25,.9,1.85),metal,-.2,1.75,0);part(new THREE.BoxGeometry(1.95,.55,1.9),glass,-.2,1.8,0);
    for(const s of [-1,1])for(const px of [-1.45,1.45]){const w=part(new THREE.CylinderGeometry(.48,.48,.32,14),rubber,px,.5,s*1.08);w.rotation.x=Math.PI/2;}
    part(new THREE.BoxGeometry(.18,.16,2.35),metal,2.15,.8,0);part(new THREE.BoxGeometry(.3,.24,.3),metal,-1.9,1.0,0);
    g.position.set(x,0,z);g.rotation.y=rotation;this.group.add(g);this.obstacles.push(new THREE.Box3().setFromObject(g));
  }
  tower(x,z){const steel=this.mat('towerSteel',0x343e3a,.52,.65),olive=this.mat('towerDeck',0x555f4c);this.box(x,2.7,z,3.8,.35,3.8,olive,true);for(const sx of [-1,1])for(const sz of [-1,1])this.box(x+sx*1.65,1.45,z+sz*1.65,.16,2.9,.16,steel);this.box(x,4.1,z,3.6,.16,3.6,steel);for(let i=0;i<4;i++)this.box(x,2.1+i*.55,z+1.9,.08,.48,.08,steel);this.box(x,5.0,z,1.1,1.4,1.1,olive);this.cylinder(x,6.0,z,.06,.06,1.2,steel,8);}
  rubble(x,z){const stone=this.mat('rubble',0x55564e,.98);for(let i=0;i<9;i++){const a=i*2.4,r=.35+(i%3)*.4;const m=this.mesh(new THREE.DodecahedronGeometry(.35+(i%4)*.12,0),stone,x+Math.cos(a)*r,.15+(i%2)*.12,z+Math.sin(a)*r);m.rotation.set(i*.4,i*.8,i*.2);}}
  build(type='urban'){
    this.clear();this.materials={};const desert=type==='desert';
    this.scene.background=new THREE.Color(desert?0xc6a77d:type==='base'?0x87918a:0x87918a);
    this.scene.fog=new THREE.Fog(desert?0xc6a77d:type==='base'?0x87918a:0x87918a,85,210);
    this.ground(type);this.road(type);
    if(type==='urban'){
      this.building(-22,-22,15,13,13,'urban',0);this.building(22,-22,15,13,10,'urban',1);this.building(-22,22,14,15,8,'urban',2);this.building(22,22,15,14,15,'urban',1);
      this.building(-35,0,8,14,6,'urban',2);this.building(35,0,8,14,7,'urban',0);
      this.container(-10,-23,0x52604d);this.container(11,22,0x53606a);
      this.sandbags(-5,13,5,2);this.sandbags(18,-7,4,2);this.vehicle(-9,7,.25);this.vehicle(11,-9,Math.PI);
      this.lamp(-13,-31);this.lamp(14,-31);this.lamp(-34,15);this.lamp(34,-15);this.lamp(-15,34);this.lamp(15,34);
      this.box(-1,.5,-17,4,1,1.2,this.mat('busStop',0x39423c),true);this.box(-1,1.5,-17,4,.08,.1,this.mat('busGlass',0x52676a,.2,.3));
      for(let i=0;i<7;i++){this.crate(-15+i%3*1.2,8+Math.floor(i/3)*1.2,.9,0x5a5846);if(i%2===0)this.rubble(15+i,13-i*.5);}
      this.barrel(-17,-10);this.barrel(-16,-10);this.fence(0,37,45,'x');
      for(const [x,z] of [[-31,-10],[30,12],[-31,28],[31,-29],[-12,32],[14,-34]])this.tree(x,z,false);
    }else if(type==='base'){
      this.building(-27,-24,18,15,7,'base',1);this.building(27,23,18,15,8,'base',0);this.building(-31,25,11,13,5,'base',2);
      this.box(0,2.5,-32,18,5,12,this.mat('hangar',0x4d584d),true);this.box(0,5.05,-32,18.5,.22,12.5,this.mat('hangarRoof',0x333d37));
      this.box(0,1.7,-25.85,9,3.3,.18,this.mat('hangarDoor',0x252f2b));
      this.container(-12,-22,0x4b5b50);this.container(13,23,0x5b5d50);this.sandbags(-8,8,7,2);this.sandbags(16,-8,6,2);
      this.fence(0,-42,84,'x');this.fence(-42,0,84,'z');this.fence(42,0,84,'z');this.tower(-34,-33);this.tower(34,32);
      this.vehicle(-9,13,.2);this.vehicle(12,-15,Math.PI);this.lamp(-18,0);this.lamp(18,0);
      this.crate(-4,-9,1.2);this.crate(-2.7,-9,1.2);this.barrel(4,12);this.barrel(5,12,0x5a4938);
      this.cylinder(0,7,-17,.55,.8,14,this.mat('radar',0x424b43),10);
      for(let i=0;i<12;i++){const x=-36+i*6;this.box(x,1.1,39,.5,2.2,.5,this.mat('bollard',0x454c43));}
      // Expanded military district with command center, hangars and urban combat lanes.
      this.building(-48,-20,15,17,12,'base',0);this.building(48,-20,15,17,10,'base',2);
      this.building(-48,25,17,16,9,'base',1);this.building(48,25,17,16,13,'base',0);
      this.building(-24,-48,19,12,8,'base',2);this.building(24,-48,19,12,8,'base',1);
      this.building(-24,48,18,12,7,'base',0);this.building(24,48,18,12,9,'base',2);
      this.box(0,3.2,32,19,6.4,13,this.mat('commandConcrete',0x687367,.92),true);
      this.box(0,6.5,32,19.6,.28,13.6,this.mat('commandRoof',0x303b35,.8,.18));
      for(let i=-3;i<=3;i++){this.box(i*2.35,4.35,38.58,1.65,1.65,.08,this.mat('commandGlass',0x36565a,.2,.55));this.box(i*2.35,4.35,38.68,1.72,.08,.12,this.mat('commandFrame',0x222c28,.6,.3));}
      this.box(0,7.65,32,6,.9,5,this.mat('controlRoom',0x414f46,.75,.2),true);
      this.box(0,8.12,34.55,5.4,.08,.08,this.mat('controlGlass',0x41636a,.15,.65));
      this.cylinder(-6,8.5,30,.08,.08,3,this.mat('antennaSteel',0x252e2a,.45,.7),8);
      for(const x of [-25,25]){
        this.box(x,3.8,0,21,7.6,17,this.mat('hangarWall',0x596457,.9),true);
        this.box(x,7.72,0,21.6,.28,17.6,this.mat('hangarRoof',0x303a34,.78,.22));
        this.box(x,2.9,8.62,12,5.8,.12,this.mat('hangarOpening',0x18211d,.98));
        for(let i=-5;i<=5;i+=2)this.box(x+i,2.9,8.75,.09,5.5,.1,this.mat('hangarDoorRib',0x697464,.8,.25));
        for(let i=-2;i<=2;i++)this.box(x+i*3,7.95,0,.12,.35,17.4,this.mat('roofRib',0x202a25,.6,.25));
      }
      for(const [x,z] of [[-48,-43],[48,-43],[-48,43],[48,43]]){this.tower(x,z);this.box(x,7.25,z,2.3,.12,2.3,this.mat('floodlight',0xd6d0a8,.25,.2));}
      for(let i=0;i<8;i++){const x=-35+i*10;this.box(x,.55,-14,5,1.1,.7,this.mat('antiVehicle',0x687064,.9),true);this.box(x,.55,14,5,1.1,.7,this.mat('antiVehicle',0x687064,.9),true);}
      this.container(-37,13,0x46574a);this.container(38,-13,0x515b4d);
      this.vehicle(-12,-5,.15);this.vehicle(13,5,Math.PI);this.vehicle(-39,32,-.3);this.vehicle(39,-32,Math.PI+.2);
      this.sandbags(-8,-18,8,2);this.sandbags(8,18,8,2);
      for(let i=0;i<16;i++){const x=-38+i*5;this.box(x,.012,0,2.4,.025,.13,this.mat('runwayMark',0xc8c9b4,.9));}
      for(const [x,z] of [[-18,-36],[18,-36],[-18,36],[18,36],[-53,0],[53,0]])this.lamp(x,z);

    }else{
      this.building(-23,-23,14,13,5,'desert',0);this.building(23,-23,14,13,7,'desert',1);this.building(-23,23,13,14,6,'desert',2);this.building(23,23,15,14,5,'desert',0);this.building(0,-36,17,9,4.5,'desert',1);
      this.container(-10,18,0x71634c);this.sandbags(7,-8,6,2);this.vehicle(-8,7,.6);this.tower(31,-31);this.tower(-32,30);
      this.cylinder(0,5,-27,.55,.8,10,this.mat('waterTower',0x5b6258),8);
      for(let i=0;i<36;i++){const x=Math.sin(i*17.2)*46,z=Math.cos(i*9.4)*46;if(Math.abs(x)<10&&Math.abs(z)<10)continue;this.tree(x,z,true);}
      for(let i=0;i<20;i++){const x=Math.sin(i*6.7)*38,z=Math.cos(i*4.9)*38;this.rubble(x,z);}
      this.barrel(-16,-12,0x65513c);this.barrel(-15,-12,0x65513c);this.crate(13,15,1.1,0x65513c);
      this.fence(0,40,65,'x');this.lamp(-16,-30);this.lamp(18,30);
    }
    if(type==='urban'){
      // Outer city district: extra blocks create a larger skyline and multiple combat lanes.
      const blocks=[[-43,-34,12,13,11],[-43,-12,11,12,8],[-43,34,13,12,13],[43,-35,13,12,12],[43,-11,12,13,9],[43,35,14,13,14],[-25,-46,14,11,10],[0,-48,17,10,8],[25,-46,14,11,12],[-25,46,14,11,9],[0,48,16,10,11],[25,46,14,11,10],[-54,15,8,13,7],[54,15,8,13,8]];
      for(let i=0;i<blocks.length;i++){const b=blocks[i];this.building(b[0],b[1],b[2],b[3],b[4],'urban',i%3);}
      for(let i=0;i<12;i++){const side=i%2?1:-1,z=-42+Math.floor(i/2)*14;this.lamp(side*30,z);}
      for(const [x,z] of [[-39,-4],[39,5],[-28,37],[29,-37],[-8,-42],[9,42]]){this.vehicle(x,z,(x+z)*.01);this.crate(x+3,z+2,.85,0x575d50);}
    }
    // Low-poly military transport plane for the insertion flyover.
    this.plane=new THREE.Group();
    const fuselage=this.mat('planeBody',0x39483c,.72,.28),wing=this.mat('planeWing',0x29352d,.72,.25),glass=this.mat('planeGlass',0x253b40,.22,.5);
    const part=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);this.plane.add(m);return m;};
    const body=part(new THREE.CylinderGeometry(.72,.52,11,10),fuselage,0,0,0);body.rotation.x=Math.PI/2;
    const wings= new THREE.Mesh(new THREE.BoxGeometry(17,.22,2.3),wing);wings.position.set(0,.15,-.4);this.plane.add(wings);
    part(new THREE.BoxGeometry(5,.18,1.5),wing,0,.15,4.5);
    part(new THREE.BoxGeometry(.2,1.4,1.8),wing,0,.72,4.5);
    part(new THREE.BoxGeometry(1.1,.8,.12),glass,0,.2,-4.8);
    for(const x of [-5.7,5.7]){const engine=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,1.9,10),this.mat('planeEngine',0x1d2521,.55,.5));engine.rotation.z=Math.PI/2;engine.position.set(x,-.15,-.5);this.plane.add(engine);}
    this.plane.position.set(-95,35,-28);this.plane.rotation.y=Math.PI/2;this.group.add(this.plane);
    this.obstacles=this.obstacles.filter(Boolean);
  }
  spawnEnemies(Enemy,count,difficulty){const spots=[[-13,-8],[13,-8],[-16,8],[16,8],[-7,-17],[7,-17],[-7,18],[7,18],[-24,0],[24,0],[-30,-17],[30,17]];for(let i=0;i<count;i++){const p=spots[i%spots.length];this.enemies.push(new Enemy(this.scene,p[0],p[1],1,difficulty));}}
  disposeObject(root){if(!root)return;const geometries=new Set(),materials=new Set();root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)materials.add(m);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}
  dispose(){if(this.group){this.scene.remove(this.group);this.disposeObject(this.group);this.group=null;}for(const e of this.enemies){this.scene.remove(e.group);this.disposeObject(e.group);}this.enemies=[];this.obstacles=[];this.materials={};this.plane=null;}
  clear(){this.dispose();this.group=new THREE.Group();this.scene.add(this.group);}
}
