import * as THREE from 'three';

export function createDesk(deskGroup) {
  // â”€â”€ SHARED MATERIALS (visible in both dark & light) â”€â”€
  const walnutMat = new THREE.MeshPhysicalMaterial({ color: 0x4a3728, metalness: 0.15, roughness: 0.45, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0x8a7d6b, metalness: 0.7, roughness: 0.2, clearcoat: 0.8 });
  const silverMat = new THREE.MeshPhysicalMaterial({ color: 0xc8c8d0, metalness: 0.95, roughness: 0.1, clearcoat: 0.8 });
  const darkChip = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.4, roughness: 0.8 });
  const pcbGreen = new THREE.MeshPhysicalMaterial({ color: 0x1e8c3a, metalness: 0.2, roughness: 0.65, clearcoat: 0.3 });
  const pcbBlue = new THREE.MeshPhysicalMaterial({ color: 0x1565c0, metalness: 0.2, roughness: 0.65, clearcoat: 0.3 });
  const goldPin = new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.95, roughness: 0.15 });
  const copper = new THREE.MeshPhysicalMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.25 });
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1.0, roughness: 0.15, clearcoat: 0.5 });
  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xf0e8d8, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.02 });
  const spaceGray = new THREE.MeshPhysicalMaterial({ color: 0x7a7a82, metalness: 0.92, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.03 });
  const darkMetal = new THREE.MeshPhysicalMaterial({ color: 0x2d2d33, metalness: 0.8, roughness: 0.35, clearcoat: 0.6 });
  const ledG = new THREE.MeshBasicMaterial({ color: 0x00ff44, transparent: true, opacity: 0.9 });
  const ledR = new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.7 });
  const bbWhite = new THREE.MeshPhysicalMaterial({ color: 0xf0ece0, roughness: 0.5, clearcoat: 0.3 });

  // â”€â”€ TABLE (dark walnut wood - visible in both modes) â”€â”€
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 8.5), walnutMat);
  tableTop.position.y = -0.2;
  deskGroup.add(tableTop);
  // Edges
  [[-8,0,0,.08,.42,8.52],[8,0,0,.08,.42,8.52],[0,0,-4.25,16.16,.42,.08],[0,0,4.25,16.16,.42,.08]].forEach(e=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(e[3],e[4],e[5]),edgeMat);
    m.position.set(e[0],e[1]-.2,e[2]); deskGroup.add(m);
  });
  // Cyan underglow strip
  const glow=new THREE.Mesh(new THREE.BoxGeometry(16.3,.015,8.7),new THREE.MeshBasicMaterial({color:0x00ddff,transparent:true,opacity:0.35}));
  glow.position.y=-.42; deskGroup.add(glow);
  // Legs
  const legMat=new THREE.MeshPhysicalMaterial({color:0x555560,metalness:0.9,roughness:0.15,clearcoat:0.8});
  [[-7,-2.4,-3.5],[7,-2.4,-3.5],[-7,-2.4,3.5],[7,-2.4,3.5]].forEach(p=>{
    const l=new THREE.Mesh(new THREE.BoxGeometry(.12,4.2,.12),legMat);
    l.position.set(p[0],p[1],p[2]); deskGroup.add(l);
  });

  // â”€â”€ LAPTOP (space gray) â”€â”€
  const laptop=new THREE.Group();
  const lBase=new THREE.Mesh(new THREE.BoxGeometry(4.5,.08,3.2),spaceGray);
  lBase.position.y=.04; laptop.add(lBase);
  // Keys
  const keyMat=new THREE.MeshPhysicalMaterial({color:0x3a3a40,metalness:0.5,roughness:0.5});
  for(let r=0;r<5;r++)for(let c=0;c<14;c++){
    const k=new THREE.Mesh(new THREE.BoxGeometry(.21,.018,.19),keyMat);
    k.position.set(-1.7+c*.26,.09,-.95+r*.27); laptop.add(k);
  }
  // Trackpad
  laptop.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  // Lid
  const lid=new THREE.Group();
  lid.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(4.5,2.8,.06),spaceGray),{position:new THREE.Vector3(0,1.4,-.03)}));
  lid.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(4.3,2.6,.005),darkMetal),{position:new THREE.Vector3(0,1.4,.02)}));
  const screenMat=new THREE.MeshPhongMaterial({color:0x0a1628,emissive:0x0a1628,emissiveIntensity:1.2});
  const deskScreen=new THREE.Mesh(new THREE.BoxGeometry(4.1,2.4,.006),screenMat);
  deskScreen.position.set(0,1.4,.025); lid.add(deskScreen);
  // Webcam
  lid.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(.03,16,16),darkChip),{position:new THREE.Vector3(0,2.72,.025)}));
  lid.position.set(0,.08,-1.55); lid.rotation.x=-.15;
  laptop.add(lid);
  laptop.position.set(.5,0,-.8); laptop.rotation.y=-.08;
  deskGroup.add(laptop);

  // â”€â”€ COFFEE MUG (lathe) â”€â”€
  const cup=new THREE.Group();
  const pts=[new THREE.Vector2(0,0),new THREE.Vector2(.38,0),new THREE.Vector2(.4,.05),new THREE.Vector2(.36,.1),new THREE.Vector2(.34,.4),new THREE.Vector2(.35,.7),new THREE.Vector2(.37,.85),new THREE.Vector2(.38,.9),new THREE.Vector2(.34,.92),new THREE.Vector2(0,.92)];
  cup.add(new THREE.Mesh(new THREE.LatheGeometry(pts,48),ceramic));
  const hc=new THREE.CubicBezierCurve3(new THREE.Vector3(.37,.75,0),new THREE.Vector3(.65,.75,0),new THREE.Vector3(.65,.25,0),new THREE.Vector3(.37,.25,0));
  cup.add(new THREE.Mesh(new THREE.TubeGeometry(hc,20,.04,12,false),ceramic));
  const coffeeDisc=new THREE.Mesh(new THREE.CircleGeometry(.33,32),new THREE.MeshPhysicalMaterial({color:0x3b1a05,roughness:.05,clearcoat:1}));
  coffeeDisc.position.set(0,.88,0); coffeeDisc.rotation.x=-Math.PI/2; cup.add(coffeeDisc);
  for(let i=0;i<5;i++){
    const s=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12}));
    s.position.set((Math.random()-.5)*.2,1+i*.12,(Math.random()-.5)*.2);
    s.userData.steamOffset=Math.random()*Math.PI*2; cup.add(s);
  }
  cup.position.set(4.5,0,1); deskGroup.add(cup);

  // â”€â”€ RASPBERRY PI (green) â”€â”€
  const rpi=new THREE.Group();
  rpi.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(1.7,.06,1.15),pcbGreen),{position:new THREE.Vector3(0,.03,0)}));
  rpi.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.42,.06,.42),darkChip),{position:new THREE.Vector3(-.1,.09,0)}));
  // Heatsink
  for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.38,.04,.02),silverMat);f.position.set(-.1,.14,-.15+i*.06);rpi.add(f);}
  // USB/Ethernet ports
  [[.85,.17,-.2],[.85,.17,.2],[.85,.17,.55]].forEach(p=>{rpi.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.32,.28,.32),silverMat),{position:new THREE.Vector3(p[0],p[1],p[2])}));});
  // GPIO (40 pins)
  for(let i=0;i<20;i++)for(let j=0;j<2;j++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.12,6),goldPin);p.position.set(-.7+i*.04,.12,-.45+j*.06);rpi.add(p);}
  // LEDs
  rpi.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.04,.02,.04),ledG),{position:new THREE.Vector3(.55,.07,-.5)}));
  rpi.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.04,.02,.04),ledR),{position:new THREE.Vector3(.62,.07,-.5)}));
  // Corner holes
  [[-0.75,.03,-.48],[.75,.03,-.48],[-.75,.03,.48],[.75,.03,.48]].forEach(p=>{const h=new THREE.Mesh(new THREE.TorusGeometry(.05,.015,8,16),copper);h.rotation.x=Math.PI/2;h.position.set(p[0],p[1],p[2]);rpi.add(h);});
  rpi.position.set(-3.5,0,2); rpi.rotation.y=.3; deskGroup.add(rpi);

  // â”€â”€ ARDUINO UNO (blue) â”€â”€
  const ard=new THREE.Group();
  ard.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(1.6,.06,2.2),pcbBlue),{position:new THREE.Vector3(0,.03,0)}));
  ard.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.35,.06,.9),darkChip),{position:new THREE.Vector3(.15,.09,.1)}));
  ard.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.3,.22,.35),silverMat),{position:new THREE.Vector3(-.55,.14,-.85)}));
  // Capacitors
  for(let i=0;i<4;i++){ard.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.12,12),new THREE.MeshStandardMaterial({color:0x444488,metalness:.3,roughness:.5})),{position:new THREE.Vector3(-.4+i*.25,.12,.5+(i%2)*.15)}));}
  // Header pins
  for(let i=0;i<14;i++){ard.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.14,6),goldPin),{position:new THREE.Vector3(-.6+i*.085,.13,-.55)}));}
  ard.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(.03,12,12),ledG),{position:new THREE.Vector3(.5,.08,-.3)}));
  ard.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  ard.position.set(-5.2,0,.8); ard.rotation.y=.5; deskGroup.add(ard);

  // â”€â”€ ESP32 â”€â”€
  const esp=new THREE.Group();
  esp.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.9,.04,1.4),darkChip),{position:new THREE.Vector3(0,.02,0)}));
  esp.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  for(let i=0;i<15;i++){
    esp.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.1,6),goldPin),{position:new THREE.Vector3(-.35,-.03,-.6+i*.085)}));
    esp.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.1,6),goldPin),{position:new THREE.Vector3(.35,-.03,-.6+i*.085)}));
  }
  esp.position.set(-4.5,.06,2.8); esp.rotation.y=-.15; deskGroup.add(esp);

  // â”€â”€ BREADBOARD â”€â”€
  const bb=new THREE.Group();
  bb.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(2.2,.08,.9),bbWhite),{position:new THREE.Vector3(0,.04,0)}));
  bb.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  bb.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  bb.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  // Jumper wires
  [[0,0xff4444],[.3,0x44ff44],[-.4,0xffaa00]].forEach(([x,c])=>{
    const w=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.5,6),new THREE.MeshBasicMaterial({color:c}));
    w.rotation.x=Math.PI/2; w.position.set(x,.1,0); bb.add(w);
  });
  bb.position.set(-2,0,3.2); bb.rotation.y=.15; deskGroup.add(bb);

  // â”€â”€ SERVO MOTOR â”€â”€
  const servo=new THREE.Group();
  servo.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  servo.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  servo.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  servo.position.set(5.5,0,-2.5); deskGroup.add(servo);

  // â”€â”€ LED STRIP (decorative) â”€â”€
  for(let i=0;i<6;i++){
    const led=new THREE.Mesh(new THREE.SphereGeometry(.04,8,8),new THREE.MeshBasicMaterial({color:[0xff0000,0x00ff00,0x0000ff,0xffff00,0xff00ff,0x00ffff][i],transparent:true,opacity:.8}));
    led.position.set(-6+i*.4,0,3.5); led.userData.ledIndex=i; deskGroup.add(led);
  }

  // â”€â”€ MULTIMETER â”€â”€
  const mm=new THREE.Group();
  mm.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  mm.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  // Dial
  mm.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  mm.position.set(6,0,1); mm.rotation.y=.2; deskGroup.add(mm);

  // â”€â”€ SOLDERING IRON â”€â”€
  const solder=new THREE.Group();
  const solderBody=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2,8),new THREE.MeshPhysicalMaterial({color:0x3366aa,metalness:.4,roughness:.3}));
  solderBody.rotation.z=Math.PI/2; solder.add(solderBody);
  const solderTip=new THREE.Mesh(new THREE.ConeGeometry(.03,.5,8),silverMat);
  solderTip.position.set(1.2,0,0); solderTip.rotation.z=-Math.PI/2; solder.add(solderTip);
  solder.position.set(3,0.06,3); solder.rotation.y=-.4; deskGroup.add(solder);

  // â”€â”€ USB CABLE â”€â”€
  const cablePts=[new THREE.Vector3(-3.5,0,-.8),new THREE.Vector3(-2.5,.3,0),new THREE.Vector3(-1.5,.1,.5),new THREE.Vector3(-.8,.05,.3)];
  const cableCurve=new THREE.CatmullRomCurve3(cablePts);
  const cable=new THREE.Mesh(new THREE.TubeGeometry(cableCurve,30,.025,8,false),new THREE.MeshStandardMaterial({color:0x222222,roughness:.8}));
  cable.position.y=.02; deskGroup.add(cable);

  // â”€â”€ DESK LAMP â”€â”€
  const lamp=new THREE.Group();
  lamp.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.45,.55,.1,32),darkMetal),{position:new THREE.Vector3(0,.05,0)}));
  lamp.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.2,12),darkMetal),{position:new THREE.Vector3(0,1.2,0)}));
  lamp.add(Object.assign(new THREE.Mesh(new THREE.ConeGeometry(.35,.45,24),darkMetal),{position:new THREE.Vector3(0,2.35,0)}));
  lamp.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  lamp.position.set(6.5,0,-2); deskGroup.add(lamp);

  // â”€â”€ NOTEBOOK + PEN â”€â”€
  const pad=new THREE.Group();
  pad.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  pad.add((function(){const m=new THREE.Mesh(),));m.position.set();return m})());
  const pen=new THREE.Mesh(new THREE.CylinderGeometry(.025,.02,1.4,8),new THREE.MeshPhysicalMaterial({color:0x2244aa,metalness:.7,roughness:.2,clearcoat:1}));
  pen.rotation.z=Math.PI/2; pen.rotation.y=.2; pen.position.set(0,.07,.3); pad.add(pen);
  pad.position.set(5.8,0,2.2); pad.rotation.y=-.3; deskGroup.add(pad);

  // â”€â”€ GLOBE STAND â”€â”€
  const stand=new THREE.Group();
  stand.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,.12,48),brass),{position:new THREE.Vector3(0,.06,0)}));
  stand.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.2,16),brass),{position:new THREE.Vector3(0,.7,0)}));
  const arm=new THREE.Mesh(new THREE.TorusGeometry(1.3,.04,16,64,Math.PI),brass);
  arm.position.y=1.5; arm.rotation.y=Math.PI/2; stand.add(arm);
  stand.position.set(-5,0,-1.5); deskGroup.add(stand);

  // â”€â”€ LIGHTING (warm + cool balanced) â”€â”€
  const spot=new THREE.SpotLight(0xffeedd,6,30,Math.PI/4,.5,1.5);
  spot.position.set(0,8,2); spot.target.position.set(0,0,0);
  deskGroup.add(spot); deskGroup.add(spot.target);
  deskGroup.add(Object.assign(new THREE.PointLight(0x88aaff,1.5,30),{position:new THREE.Vector3(-6,5,-4)}));
  deskGroup.add(Object.assign(new THREE.PointLight(0xff8844,.8,25),{position:new THREE.Vector3(6,4,-3)}));
  // Lamp spotlight
  const lampSpot=new THREE.SpotLight(0xffffaa,2.5,8,Math.PI/5,.6,2);
  lampSpot.position.set(6.5,2.3,-1.9); lampSpot.target.position.set(5.5,0,0);
  deskGroup.add(lampSpot); deskGroup.add(lampSpot.target);
  deskGroup.add(Object.assign(new THREE.PointLight(0x00ccff,.5,12),{position:new THREE.Vector3(0,-1,0)}));

  return { deskScreen, cup, rpi, ard, laptop, walnutMat, edgeMat, screenMat };
}

export function updateDeskTheme(result, isDark) {
  if (!result) return;
  const {walnutMat, edgeMat, screenMat} = result;
  if (isDark) {
    if(walnutMat) { walnutMat.color.setHex(0x4a3728); }
    if(edgeMat) { edgeMat.color.setHex(0x8a7d6b); }
    if(screenMat) { screenMat.color.setHex(0x0a1628); screenMat.emissive.setHex(0x0a1628); }
  } else {
    if(walnutMat) { walnutMat.color.setHex(0x6b5240); }
    if(edgeMat) { edgeMat.color.setHex(0x9a8d7b); }
    if(screenMat) { screenMat.color.setHex(0xe8e0d4); screenMat.emissive.setHex(0xe8e0d4); }
  }
}

export function animateDesk(deskGroup, time) {
  deskGroup.traverse(obj => {
    if (obj.userData.steamOffset !== undefined) {
      const t = obj.userData.steamOffset;
      obj.position.y += Math.sin(time * 2 + t) * 0.0008;
      obj.material.opacity = 0.06 + Math.sin(time * 1.5 + t) * 0.04;
    }
    if (obj.userData.ledIndex !== undefined) {
      obj.material.opacity = 0.4 + Math.sin(time * 3 + obj.userData.ledIndex) * 0.4;
    }
  });
}

