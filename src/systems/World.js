import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class World {
  constructor(scene) {
    this.scene = scene;
    this.bounds = 43;
    this.obstacles = [];
    this.enemies = [];
    this.group = new THREE.Group();
    scene.add(this.group);
    this.materials = {};
  }

  mat(name, color, roughness = .88, metalness = 0) {
    if (!this.materials[name]) this.materials[name] = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    return this.materials[name];
  }

  mesh(geometry, material, x, y, z, cast = true) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    this.group.add(m);
    return m;
  }

  box(x, y, z, sx, sy, sz, material, collide = true) {
    const m = this.mesh(new THREE.BoxGeometry(sx, sy, sz), material, x, y, z);
    if (collide) this.obstacles.push(new THREE.Box3().setFromObject(m));
    return m;
  }

  cylinder(x, y, z, rt, rb, h, material, sides = 10) {
    return this.mesh(new THREE.CylinderGeometry(rt, rb, h, sides), material, x, y, z);
  }

  ground(type) {
    const colors = { urban: 0x555b55, base: 0x64685c, desert: 0xb29a70 };
    const ground = this.mesh(new THREE.PlaneGeometry(100, 100), this.mat('ground', colors[type]), 0, -.32, 0, false);
    ground.rotation.x = -Math.PI / 2;
    const patchMat = this.mat('groundPatch', type === 'desert' ? 0xa88e64 : 0x62675e);
    for (let i = 0; i < 34; i++) {
      const x = Math.sin(i * 12.73) * 39, z = Math.cos(i * 8.31) * 39;
      const p = this.mesh(new THREE.CircleGeometry(1.1 + (i % 4) * .45, 7), patchMat, x, -.305, z, false);
      p.rotation.x = -Math.PI / 2;
      p.scale.set(1.5 + (i % 3), .7 + (i % 2), 1);
    }
  }

  road(type) {
    const asphalt = this.mat('asphalt', type === 'desert' ? 0x756b58 : 0x292f30);
    const line = this.mat('roadLine', 0xd0c8a7);
    this.box(0, -.045, 0, 13, .07, 100, asphalt, false);
    this.box(0, -.044, 0, 100, .07, 10, asphalt, false);
    for (let z = -43; z < 44; z += 8) this.box(0, .002, z, .18, .018, 3.4, line, false);
    for (let x = -43; x < 44; x += 8) this.box(x, .002, 0, 3.4, .018, .18, line, false);
    const curb = this.mat('curb', type === 'desert' ? 0x988565 : 0x777a72);
    this.box(-6.8, .05, 0, .35, .18, 100, curb, false);
    this.box(6.8, .05, 0, .35, .18, 100, curb, false);
    this.box(0, .05, -5.2, 100, .18, .35, curb, false);
    this.box(0, .05, 5.2, 100, .18, .35, curb, false);
  }

  building(x, z, w, d, h, palette = 'urban') {
    const wallColors = palette === 'desert' ? [0xb99b70, 0xc7ad82, 0x967b58] :
      palette === 'base' ? [0x626d5a, 0x747c68, 0x4b584b] : [0x777b76, 0x666d6d, 0x89877c];
    const wall = this.mat('wall' + palette + wallColors[0], wallColors[Math.abs(Math.floor(x + z)) % wallColors.length]);
    const dark = this.mat('windowFrame', 0x252d2e, .56, .25);
    const glass = this.mat('glass', 0x344c53, .25, .35);
    const roof = this.mat('roof' + palette, palette === 'desert' ? 0x6f5943 : 0x353d3b);
    this.box(x, h / 2, z, w, h, d, wall);
    this.box(x, h + .12, z, w + .45, .24, d + .45, roof, false);
    this.box(x, .18, z + d / 2 + .04, w, .36, .12, dark, false);
    const floors = Math.max(1, Math.floor(h / 2.7));
    const count = Math.max(2, Math.floor(w / 2.3));
    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < count; i++) {
        const wx = x - w / 2 + (i + .5) * w / count;
        const wy = 1.15 + f * 2.55;
        if (wy > h - .65) continue;
        this.box(wx, wy, z + d / 2 + .075, .92, 1.05, .09, dark, false);
        this.box(wx, wy, z + d / 2 + .13, .72, .82, .035, glass, false);
        this.box(wx, wy - .58, z + d / 2 + .16, 1.05, .09, .18, roof, false);
      }
    }
    for (let side of [-1, 1]) {
      this.box(x + side * (w / 2 + .08), h * .55, z, .14, h * .9, d + .15, dark, false);
    }
    this.box(x, h + .38, z, .65, .28, .65, dark, false);
  }

  tree(x, z, desert = false) {
    const bark = this.mat('bark', desert ? 0x65533d : 0x514332);
    const leaves = this.mat('leaves' + desert, desert ? 0x73764b : 0x344d35);
    this.cylinder(x, .95, z, .18, .27, 1.9, bark, 7);
    if (desert) {
      const crown = this.mesh(new THREE.SphereGeometry(1.15, 7, 6), leaves, x, 2.25, z);
      crown.scale.set(1.1, .8, 1.1);
    } else {
      this.mesh(new THREE.ConeGeometry(1.45, 3.2, 7), leaves, x, 3.0, z);
      this.mesh(new THREE.ConeGeometry(1.15, 2.5, 7), leaves, x, 4.0, z);
    }
  }

  streetLight(x, z) {
    const metal = this.mat('lampMetal', 0x333b39, .4, .65);
    const lamp = this.mat('lampGlow', 0xe2d6a9, .3, .1);
    this.cylinder(x, 3.3, z, .07, .1, 6.6, metal, 8);
    const arm = this.box(x + .7, 6.45, z, 1.45, .09, .09, metal, false);
    this.box(x + 1.3, 6.32, z, .45, .13, .35, lamp, false);
  }

  container(x, z, color = 0x45584a) {
    const body = this.mat('container' + color, color, .75, .25);
    this.box(x, 1.35, z, 7, 2.7, 2.7, body);
    const rib = this.mat('containerRib', 0x26332d, .7, .35);
    for (let i = -3; i <= 3; i++) this.box(x + i * .92, 1.35, z + 1.38, .07, 2.55, .08, rib, false);
    this.box(x, 2.74, z, 7.1, .08, 2.8, rib, false);
  }

  sandbags(x, z, count = 5) {
    const bag = this.mat('sandbag', 0x8a8062);
    for (let i = 0; i < count; i++) {
      const m = this.mesh(new THREE.BoxGeometry(1.05, .42, .55), bag, x + i * .92, .28, z);
      m.rotation.y = (i % 2 ? .04 : -.04);
    }
  }

  addVehicle(x, z, metal, olive) {
    const v = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.05, 2.25), olive);
    body.position.y = .95; v.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.25, .85, 1.85), metal);
    cabin.position.set(-.15, 1.75, 0); v.add(cabin);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.9, .5, 1.9), this.mat('vehicleGlass', 0x354a4c, .25, .3));
    glass.position.set(-.15, 1.8, 0); v.add(glass);
    for (const s of [-1, 1]) for (let i = -1; i <= 1; i += 2) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .32, 12), metal);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(i * 1.35, .55, s * 1.12); v.add(wheel);
    }
    v.position.set(x, 0, z); this.group.add(v);
    this.obstacles.push(new THREE.Box3().setFromObject(v));
  }

  build(type = 'urban') {
    this.clear();
    this.materials = {};
    const desert = type === 'desert';
    this.scene.background = new THREE.Color(desert ? 0xc4a77e : type === 'base' ? 0x87918a : 0x929b9b);
    this.scene.fog = new THREE.Fog(desert ? 0xc4a77e : 0x929b9b, 48, 145);
    this.ground(type);
    this.road(type);
    const metal = this.mat('metal', 0x303936, .48, .55);
    const olive = this.mat('olive', 0x4c5942);
    if (type === 'urban') {
      this.building(-21, -21, 13, 12, 12, 'urban');
      this.building(22, -22, 14, 12, 9, 'urban');
      this.building(-22, 22, 13, 14, 8, 'urban');
      this.building(22, 22, 14, 13, 14, 'urban');
      this.building(-34, 0, 8, 13, 6, 'urban');
      this.building(34, 0, 8, 13, 7, 'urban');
      this.container(-10, -22, 0x52604d);
      this.container(10, 22, 0x53606a);
      this.sandbags(-5, 13, 5); this.sandbags(18, -7, 4);
      this.addVehicle(-8, 7, metal, olive); this.addVehicle(11, -9, metal, olive);
      for (const [x,z] of [[-13,-31],[14,-31],[-34,15],[34,-15],[-15,34],[15,34]]) this.streetLight(x,z);
    } else if (type === 'base') {
      this.building(-25, -23, 18, 14, 7, 'base');
      this.building(25, 22, 16, 14, 8, 'base');
      this.building(-30, 25, 10, 12, 5, 'base');
      this.container(-12, -23, 0x4b5b50); this.container(12, 23, 0x5b5d50);
      this.box(0, 2.2, -32, 14, 4.4, 8, olive);
      this.box(0, 4.5, -32, 14.5, .25, 8.5, metal, false);
      this.sandbags(-8, 8, 7); this.sandbags(16, -8, 6);
      for (let x=-38; x<=38; x+=4) {
        this.cylinder(x, 1.15, -40, .07, .07, 2.3, metal, 6);
        this.cylinder(x, 1.15, 40, .07, .07, 2.3, metal, 6);
      }
      this.addVehicle(-9, 13, metal, olive); this.addVehicle(12, -15, metal, olive);
      this.box(-39, 1.4, 0, .4, 2.8, 80, metal); this.box(39, 1.4, 0, .4, 2.8, 80, metal);
    } else {
      this.building(-22, -22, 13, 12, 5, 'desert');
      this.building(22, -22, 13, 12, 7, 'desert');
      this.building(-22, 22, 12, 13, 6, 'desert');
      this.building(22, 22, 14, 13, 5, 'desert');
      this.building(0, -35, 16, 9, 4.5, 'desert');
      this.container(-10, 18, 0x71634c);
      this.sandbags(7, -8, 6);
      this.addVehicle(-8, 7, metal, olive);
      this.cylinder(0, 5, -27, .55, .8, 10, metal, 8);
      for (let i=0;i<28;i++) {
        const x=Math.sin(i*17.2)*39, z=Math.cos(i*9.4)*39;
        if (Math.abs(x)<10 && Math.abs(z)<10) continue;
        this.tree(x,z,true);
      }
      for (let i=0;i<10;i++) {
        const x=Math.sin(i*8.2)*37,z=Math.cos(i*5.7)*37;
        if (Math.abs(x)>9 || Math.abs(z)>9) this.tree(x,z,true);
      }
    }
    if (type !== 'desert') {
      for (let i=0;i<22;i++) {
        const x=Math.sin(i*13.7)*39,z=Math.cos(i*8.3)*39;
        if (Math.abs(x)<9 || Math.abs(z)<9) continue;
        this.tree(x,z,false);
      }
    }
    this.obstacles = this.obstacles.filter(Boolean);
  }

  spawnEnemies(Enemy, count, difficulty) {
    for (let i=0;i<count;i++) {
      const a=i/count*Math.PI*2, r=19+(i%3)*5;
      this.enemies.push(new Enemy(this.scene,Math.sin(a)*r,Math.cos(a)*r,1,difficulty));
    }
  }

  disposeObject(root) {
    if (!root) return;
    const geometries=new Set(), materials=new Set();
    root.traverse(o=>{
      if(o.geometry) geometries.add(o.geometry);
      if(o.material) for(const m of Array.isArray(o.material)?o.material:[o.material]) if(m) materials.add(m);
    });
    for(const g of geometries) g.dispose();
    for(const m of materials) m.dispose();
  }

  dispose() {
    if(this.group){this.scene.remove(this.group);this.disposeObject(this.group);this.group=null;}
    for(const e of this.enemies){this.scene.remove(e.group);this.disposeObject(e.group);}
    this.enemies=[];this.obstacles=[];this.materials={};
  }

  clear() {
    this.dispose();
    this.group=new THREE.Group();
    this.scene.add(this.group);
  }
}
