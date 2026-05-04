import * as THREE from 'three';

// Helper to create and position a mesh
function m(geo, mat, x, y, z) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (x !== undefined) mesh.position.set(x, y, z);
  return mesh;
}

export function createDesk(deskGroup) {
  // ── MATERIALS ──
  const walnutMat = new THREE.MeshPhysicalMaterial({ color: 0x1a0f0a, metalness: 0.3, roughness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1.0, roughness: 0.1, clearcoat: 0.8 });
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

  // ── TABLE ──
  deskGroup.add(m(new THREE.BoxGeometry(16, 0.4, 8.5), walnutMat, 0, -0.2, 0));
  [[-8,0,0,.08,.42,8.52],[8,0,0,.08,.42,8.52],[0,0,-4.25,16.16,.42,.08],[0,0,4.25,16.16,.42,.08]].forEach(e => {
    deskGroup.add(m(new THREE.BoxGeometry(e[3],e[4],e[5]), edgeMat, e[0], e[1]-.2, e[2]));
  });
  const underglowMat = new THREE.MeshBasicMaterial({color:0xd4af37,transparent:true,opacity:0.6});
  deskGroup.add(m(new THREE.BoxGeometry(16.3,.015,8.7), underglowMat, 0, -.42, 0));
  const legMat = new THREE.MeshPhysicalMaterial({color:0x1a120a,metalness:0.9,roughness:0.15,clearcoat:0.8});
  [[-7,-2.4,-3.5],[7,-2.4,-3.5],[-7,-2.4,3.5],[7,-2.4,3.5]].forEach(p => {
    deskGroup.add(m(new THREE.BoxGeometry(.12,4.2,.12), legMat, p[0], p[1], p[2]));
  });

  // ── LAPTOP ──
  const laptop = new THREE.Group();
  laptop.add(m(new THREE.BoxGeometry(4.5,.08,3.2), spaceGray, 0, .04, 0));
  const keyMat = new THREE.MeshPhysicalMaterial({color:0x3a3a40,metalness:0.5,roughness:0.5});
  for(let r=0;r<5;r++) for(let c=0;c<14;c++)
    laptop.add(m(new THREE.BoxGeometry(.21,.018,.19), keyMat, -1.7+c*.26, .09, -.95+r*.27));
  laptop.add(m(new THREE.BoxGeometry(1.4,.005,.85), new THREE.MeshPhysicalMaterial({color:0x4a4a50,metalness:0.6,roughness:0.1,clearcoat:1}), 0, .085, .85));
  const lid = new THREE.Group();
  lid.add(m(new THREE.BoxGeometry(4.5,2.8,.06), spaceGray, 0, 1.4, -.03));
  lid.add(m(new THREE.BoxGeometry(4.3,2.6,.005), darkMetal, 0, 1.4, .02));
  const screenMat = new THREE.MeshPhongMaterial({color:0x0a1628,emissive:0x0a1628,emissiveIntensity:1.2});
  const deskScreen = m(new THREE.BoxGeometry(4.1,2.4,.006), screenMat, 0, 1.4, .025);
  lid.add(deskScreen);
  lid.add(m(new THREE.SphereGeometry(.03,16,16), darkChip, 0, 2.72, .025));
  lid.position.set(0,.08,-1.55); lid.rotation.x = -.15;
  laptop.add(lid);
  laptop.position.set(.5,0,-.8); laptop.rotation.y = -.08;
  deskGroup.add(laptop);

  // ── COFFEE MUG ──
  const cup = new THREE.Group();
  const pts = [new THREE.Vector2(0,0),new THREE.Vector2(.38,0),new THREE.Vector2(.4,.05),new THREE.Vector2(.36,.1),new THREE.Vector2(.34,.4),new THREE.Vector2(.35,.7),new THREE.Vector2(.37,.85),new THREE.Vector2(.38,.9),new THREE.Vector2(.34,.92),new THREE.Vector2(0,.92)];
  cup.add(new THREE.Mesh(new THREE.LatheGeometry(pts,48), ceramic));
  const hc = new THREE.CubicBezierCurve3(new THREE.Vector3(.37,.75,0),new THREE.Vector3(.65,.75,0),new THREE.Vector3(.65,.25,0),new THREE.Vector3(.37,.25,0));
  cup.add(new THREE.Mesh(new THREE.TubeGeometry(hc,20,.04,12,false), ceramic));
  const cd = new THREE.Mesh(new THREE.CircleGeometry(.33,32), new THREE.MeshPhysicalMaterial({color:0x3b1a05,roughness:.05,clearcoat:1}));
  cd.position.set(0,.88,0); cd.rotation.x = -Math.PI/2; cup.add(cd);
  for(let i=0;i<5;i++){
    const s = m(new THREE.SphereGeometry(.03,8,8), new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12}), (Math.random()-.5)*.2, 1+i*.12, (Math.random()-.5)*.2);
    s.userData.steamOffset = Math.random()*Math.PI*2; cup.add(s);
  }
  cup.position.set(4.5,0,1); deskGroup.add(cup);

  // ── RASPBERRY PI ──
  const rpi = new THREE.Group();
  rpi.add(m(new THREE.BoxGeometry(1.7,.06,1.15), pcbGreen, 0, .03, 0));
  rpi.add(m(new THREE.BoxGeometry(.42,.06,.42), darkChip, -.1, .09, 0));
  for(let i=0;i<6;i++) rpi.add(m(new THREE.BoxGeometry(.38,.04,.02), silverMat, -.1, .14, -.15+i*.06));
  [[.85,.17,-.2],[.85,.17,.2],[.85,.17,.55]].forEach(p => rpi.add(m(new THREE.BoxGeometry(.32,.28,.32), silverMat, p[0], p[1], p[2])));
  for(let i=0;i<20;i++) for(let j=0;j<2;j++) rpi.add(m(new THREE.CylinderGeometry(.01,.01,.12,6), goldPin, -.7+i*.04, .12, -.45+j*.06));
  rpi.add(m(new THREE.BoxGeometry(.04,.02,.04), ledG, .55, .07, -.5));
  rpi.add(m(new THREE.BoxGeometry(.04,.02,.04), ledR, .62, .07, -.5));
  [[-0.75,.03,-.48],[.75,.03,-.48],[-.75,.03,.48],[.75,.03,.48]].forEach(p => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(.05,.015,8,16), copper);
    h.rotation.x = Math.PI/2; h.position.set(p[0],p[1],p[2]); rpi.add(h);
  });
  rpi.position.set(-3.5,0,2); rpi.rotation.y = .3; deskGroup.add(rpi);

  // ── ARDUINO ──
  const ard = new THREE.Group();
  ard.add(m(new THREE.BoxGeometry(1.6,.06,2.2), pcbBlue, 0, .03, 0));
  ard.add(m(new THREE.BoxGeometry(.35,.06,.9), darkChip, .15, .09, .1));
  ard.add(m(new THREE.BoxGeometry(.3,.22,.35), silverMat, -.55, .14, -.85));
  for(let i=0;i<4;i++) ard.add(m(new THREE.CylinderGeometry(.05,.05,.12,12), new THREE.MeshStandardMaterial({color:0x444488,metalness:.3,roughness:.5}), -.4+i*.25, .12, .5+(i%2)*.15));
  for(let i=0;i<14;i++) ard.add(m(new THREE.CylinderGeometry(.012,.012,.14,6), goldPin, -.6+i*.085, .13, -.55));
  ard.add(m(new THREE.SphereGeometry(.03,12,12), ledG, .5, .08, -.3));
  ard.add(m(new THREE.CylinderGeometry(.05,.05,.04,16), new THREE.MeshStandardMaterial({color:0xcc4444,roughness:.3}), .5, .08, .6));
  ard.position.set(-5.2,0,.8); ard.rotation.y = .5; deskGroup.add(ard);

  // ── ESP32 ──
  const esp = new THREE.Group();
  esp.add(m(new THREE.BoxGeometry(.9,.04,1.4), darkChip, 0, .02, 0));
  esp.add(m(new THREE.BoxGeometry(.7,.04,.4), new THREE.MeshPhysicalMaterial({color:0x2a2a44,metalness:.3,roughness:.6}), 0, .02, -.5));
  for(let i=0;i<15;i++){
    esp.add(m(new THREE.CylinderGeometry(.008,.008,.1,6), goldPin, -.35, -.03, -.6+i*.085));
    esp.add(m(new THREE.CylinderGeometry(.008,.008,.1,6), goldPin, .35, -.03, -.6+i*.085));
  }
  esp.position.set(-4.5,.06,2.8); esp.rotation.y = -.15; deskGroup.add(esp);

  // ── BREADBOARD ──
  const bb = new THREE.Group();
  bb.add(m(new THREE.BoxGeometry(2.2,.08,.9), new THREE.MeshPhysicalMaterial({color:0xf0ece0,roughness:.5,clearcoat:.3}), 0, .04, 0));
  bb.add(m(new THREE.BoxGeometry(2,.005,.06), new THREE.MeshBasicMaterial({color:0xccccbb}), 0, .085, 0));
  bb.add(m(new THREE.BoxGeometry(2,.005,.01), new THREE.MeshBasicMaterial({color:0xff3333}), 0, .085, -.38));
  bb.add(m(new THREE.BoxGeometry(2,.005,.01), new THREE.MeshBasicMaterial({color:0x3333ff}), 0, .085, .38));
  [[0,0xff4444],[.3,0x44ff44],[-.4,0xffaa00]].forEach(([x,c]) => {
    const w = m(new THREE.CylinderGeometry(.012,.012,.5,6), new THREE.MeshBasicMaterial({color:c}), x, .1, 0);
    w.rotation.x = Math.PI/2; bb.add(w);
  });
  bb.position.set(-2,0,3.2); bb.rotation.y = .15; deskGroup.add(bb);

  // ── SERVO MOTOR ──
  const servo = new THREE.Group();
  servo.add(m(new THREE.BoxGeometry(.5,.4,.25), new THREE.MeshPhysicalMaterial({color:0x2244aa,roughness:.6}), 0, .2, 0));
  servo.add(m(new THREE.CylinderGeometry(.06,.06,.08,16), new THREE.MeshStandardMaterial({color:0xeeeeee,metalness:.8,roughness:.2}), 0, .42, 0));
  servo.add(m(new THREE.BoxGeometry(.4,.03,.06), new THREE.MeshStandardMaterial({color:0xeeeeee}), .15, .45, 0));
  servo.position.set(5.5,0,-2.5); deskGroup.add(servo);

  // ── LED STRIP ──
  for(let i=0;i<6;i++){
    const led = m(new THREE.SphereGeometry(.04,8,8), new THREE.MeshBasicMaterial({color:[0xff0000,0x00ff00,0x0000ff,0xffff00,0xff00ff,0x00ffff][i],transparent:true,opacity:.8}), -6+i*.4, 0, 3.5);
    led.userData.ledIndex = i; deskGroup.add(led);
  }

  // ── MULTIMETER ──
  const mm = new THREE.Group();
  mm.add(m(new THREE.BoxGeometry(.8,.15,1.2), new THREE.MeshPhysicalMaterial({color:0xcc8800,roughness:.5,metalness:.2}), 0, .075, 0));
  mm.add(m(new THREE.BoxGeometry(.6,.005,.5), new THREE.MeshBasicMaterial({color:0x112233}), 0, .16, -.2));
  mm.add(m(new THREE.CylinderGeometry(.12,.12,.04,24), new THREE.MeshStandardMaterial({color:0x333333}), 0, .17, .25));
  mm.position.set(6,0,1); mm.rotation.y = .2; deskGroup.add(mm);

  // ── SOLDERING IRON ──
  const solder = new THREE.Group();
  const sb = m(new THREE.CylinderGeometry(.04,.04,2,8), new THREE.MeshPhysicalMaterial({color:0x3366aa,metalness:.4,roughness:.3}), 0, 0, 0);
  sb.rotation.z = Math.PI/2; solder.add(sb);
  const st = m(new THREE.ConeGeometry(.03,.5,8), silverMat, 1.2, 0, 0);
  st.rotation.z = -Math.PI/2; solder.add(st);
  solder.position.set(3,.06,3); solder.rotation.y = -.4; deskGroup.add(solder);

  // ── USB CABLE ──
  const cableCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.5,0,-.8),new THREE.Vector3(-2.5,.3,0),new THREE.Vector3(-1.5,.1,.5),new THREE.Vector3(-.8,.05,.3)]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve,30,.025,8,false), new THREE.MeshStandardMaterial({color:0x222222,roughness:.8}));
  cable.position.y = .02; deskGroup.add(cable);

  // ── DESK LAMP ──
  const lamp = new THREE.Group();
  lamp.add(m(new THREE.CylinderGeometry(.45,.55,.1,32), darkMetal, 0, .05, 0));
  lamp.add(m(new THREE.CylinderGeometry(.035,.035,2.2,12), darkMetal, 0, 1.2, 0));
  lamp.add(m(new THREE.ConeGeometry(.35,.45,24), darkMetal, 0, 2.35, 0));
  lamp.add(m(new THREE.SphereGeometry(.12,16,16), new THREE.MeshBasicMaterial({color:0xffeecc,transparent:true,opacity:.85}), 0, 2.15, .08));
  lamp.position.set(6.5,0,-2); deskGroup.add(lamp);

  // ── NOTEBOOK + PEN ──
  const pad = new THREE.Group();
  pad.add(m(new THREE.BoxGeometry(1.2,.04,1.6), new THREE.MeshPhysicalMaterial({color:0x2a2a2a,roughness:.8}), 0, .02, 0));
  pad.add(m(new THREE.BoxGeometry(1.15,.005,1.55), new THREE.MeshStandardMaterial({color:0xf5f0e0,roughness:.9}), 0, .045, 0));
  const pen = m(new THREE.CylinderGeometry(.025,.02,1.4,8), new THREE.MeshPhysicalMaterial({color:0x2244aa,metalness:.7,roughness:.2,clearcoat:1}), 0, .07, .3);
  pen.rotation.z = Math.PI/2; pen.rotation.y = .2; pad.add(pen);
  pad.position.set(5.8,0,2.2); pad.rotation.y = -.3; deskGroup.add(pad);

  // ── GLOBE STAND ──
  const stand = new THREE.Group();
  stand.add(m(new THREE.CylinderGeometry(.7,.9,.12,48), brass, 0, .06, 0));
  stand.add(m(new THREE.CylinderGeometry(.05,.05,1.2,16), brass, 0, .7, 0));
  const arm = new THREE.Mesh(new THREE.TorusGeometry(1.3,.04,16,64,Math.PI), brass);
  arm.position.y = 1.5; arm.rotation.y = Math.PI/2; stand.add(arm);
  stand.position.set(-5,0,-1.5); deskGroup.add(stand);

  // ── LIGHTING ──
  const spot = new THREE.SpotLight(0xffeedd, 8, 40, Math.PI/4, 0.5, 1.5);
  spot.position.set(2, 12, 4); 
  spot.target.position.set(0, 0, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.width = 2048;
  spot.shadow.mapSize.height = 2048;
  spot.shadow.camera.near = 0.5;
  spot.shadow.camera.far = 25;
  spot.shadow.bias = -0.0001;
  deskGroup.add(spot); deskGroup.add(spot.target);
  
  const fill = new THREE.PointLight(0x88aaff, 2.5, 30); 
  fill.position.set(-6, 5, -4); 
  deskGroup.add(fill);
  
  const rim = new THREE.PointLight(0xff8844, 1.5, 25); 
  rim.position.set(6, 4, -3); 
  deskGroup.add(rim);
  
  const lampSpot = new THREE.SpotLight(0xffffaa, 3.5, 12, Math.PI/5, 0.6, 2);
  lampSpot.position.set(6.5, 2.3, -1.9); 
  lampSpot.target.position.set(5.5, 0, 0);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.width = 1024;
  lampSpot.shadow.mapSize.height = 1024;
  lampSpot.shadow.bias = -0.0005;
  deskGroup.add(lampSpot); deskGroup.add(lampSpot.target);
  
  const ug = new THREE.PointLight(0x00ccff, 0.8, 12); 
  ug.position.set(0, -1, 0); 
  deskGroup.add(ug);

  // ── ROOM ENVIRONMENT & ROYAL BACKDROP ──
  const roomGroup = new THREE.Group();
  
  // Premium spherical backdrop
  const domeGeo = new THREE.SphereGeometry(50, 64, 64);
  const domeMat = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      color1: { value: new THREE.Color(0x06060a) }, // Deep royal dark
      color2: { value: new THREE.Color(0x1a120a) }, // Warm gold/dark
      color3: { value: new THREE.Color(0xd4af37) }, // Gold highlights
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 color1;
      uniform vec3 color2;
      uniform vec3 color3;
      varying vec2 vUv;
      varying vec3 vPos;
      
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v) {
        const vec2  C = vec2(1.0/6.0, 1.0/3.0);
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute( permute( permute( i.z + vec4(0.0, i1.z, i2.z, 1.0 )) + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 0.142857142857;
        vec3  ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );
        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
      }

      void main() {
        vec3 pos = vPos * 0.05;
        float n1 = snoise(pos + time * 0.03);
        float n2 = snoise(pos * 2.0 - time * 0.05);
        float noise = (n1 + n2) * 0.5;
        
        vec3 base = mix(color1, color2, noise * 0.5 + 0.5);
        
        // Royal gold veins / nebula effect
        float vein = abs(snoise(pos * 3.0 + time * 0.02));
        vein = smoothstep(0.1, 0.0, vein);
        
        vec3 finalColor = mix(base, color3, vein * 0.3);
        
        // Vertical gradient to blend into floor
        float floorBlend = smoothstep(-10.0, 10.0, vPos.y);
        finalColor *= floorBlend * 0.8 + 0.2;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false
  });
  
  const dome = new THREE.Mesh(domeGeo, domeMat);
  roomGroup.add(dome);

  // Reflective premium floor
  const floorMat = new THREE.MeshPhysicalMaterial({
    color: 0x050508,
    roughness: 0.1,
    metalness: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(48, 48, 0.1, 64), floorMat);
  floor.position.set(0, -4.5, 0);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Floating animated dust particles
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 1200;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSpeed = new Float32Array(dustCount);
  const dustSize = new Float32Array(dustCount);
  
  for(let i=0; i<dustCount; i++) {
    dustPos[i*3] = (Math.random() - 0.5) * 40;
    dustPos[i*3+1] = Math.random() * 20 - 5;
    dustPos[i*3+2] = (Math.random() - 0.5) * 30;
    dustSpeed[i] = Math.random() * 0.01 + 0.005;
    dustSize[i] = Math.random() * 0.5 + 0.5;
  }
  
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSpeed', new THREE.BufferAttribute(dustSpeed, 1));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSize, 1));
  
  const dustMat = new THREE.ShaderMaterial({
    uniforms: { 
      time: { value: 0 },
      dustColor: { value: new THREE.Color(0xd4af37) }
    },
    vertexShader: `
      uniform float time;
      attribute float aSpeed;
      attribute float aSize;
      varying float vAlpha;
      void main() {
        vec3 pos = position;
        pos.y += time * aSpeed * 15.0;
        pos.x += sin(time * aSpeed * 10.0 + position.y * 0.5) * 0.8;
        pos.z += cos(time * aSpeed * 8.0 + position.x * 0.5) * 0.8;
        
        // loop y
        pos.y = mod(pos.y + 5.0, 25.0) - 5.0;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = (25.0 * aSize / -mvPosition.z);
        
        // fade near top and bottom
        vAlpha = smoothstep(-5.0, 0.0, pos.y) * smoothstep(20.0, 15.0, pos.y);
      }
    `,
    fragmentShader: `
      uniform vec3 dustColor;
      varying float vAlpha;
      void main() {
        float r = distance(gl_PointCoord, vec2(0.5));
        if (r > 0.5) discard;
        float alpha = (0.5 - r) * 2.0;
        gl_FragColor = vec4(dustColor, alpha * vAlpha * 0.6);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  
  const dustParticles = new THREE.Points(dustGeo, dustMat);
  roomGroup.add(dustParticles);
  
  deskGroup.add(roomGroup);

  return { deskScreen, cup, rpi, ard, laptop, walnutMat, edgeMat, screenMat, domeMat, floorMat, dustMat, underglowMat, legMat };
}

export function updateDeskTheme(result, isDark) {
  if (!result) return;
  const {walnutMat, edgeMat, screenMat, domeMat, floorMat, dustMat, underglowMat, legMat} = result;
  if (isDark) {
    if(walnutMat) { walnutMat.color.setHex(0x1a0f0a); walnutMat.roughness = 0.15; walnutMat.metalness = 0.3; } // Deep glossy ebony
    if(edgeMat) { edgeMat.color.setHex(0xd4af37); edgeMat.metalness = 1.0; edgeMat.roughness = 0.1; } // Pure Gold
    if(underglowMat) underglowMat.color.setHex(0xd4af37);
    if(legMat) legMat.color.setHex(0x1a120a);
    if(screenMat) { screenMat.color.setHex(0x0a1628); screenMat.emissive.setHex(0x0a1628); }
    if(domeMat) {
      domeMat.uniforms.color1.value.setHex(0x06060a);
      domeMat.uniforms.color2.value.setHex(0x1a120a);
      domeMat.uniforms.color3.value.setHex(0xd4af37);
    }
    if(floorMat) { floorMat.color.setHex(0x050508); floorMat.roughness = 0.05; }
    if(dustMat) dustMat.uniforms.dustColor.value.setHex(0xd4af37);
  } else {
    if(walnutMat) { walnutMat.color.setHex(0xfdfbf7); walnutMat.roughness = 0.05; walnutMat.metalness = 0.1; } // Polished ivory/marble
    if(edgeMat) { edgeMat.color.setHex(0xc5a059); edgeMat.metalness = 1.0; edgeMat.roughness = 0.15; } // Soft Champagne Gold
    if(underglowMat) underglowMat.color.setHex(0xc5a059);
    if(legMat) legMat.color.setHex(0xdcd2c6);
    if(screenMat) { screenMat.color.setHex(0xe8e0d4); screenMat.emissive.setHex(0xe8e0d4); }
    if(domeMat) {
      domeMat.uniforms.color1.value.setHex(0xfffdfa); // Pure silk white
      domeMat.uniforms.color2.value.setHex(0xf4ead8); // Warm cream
      domeMat.uniforms.color3.value.setHex(0xc5a059); // Champagne gold veins
    }
    if(floorMat) { floorMat.color.setHex(0xf4ead8); floorMat.roughness = 0.1; }
    if(dustMat) dustMat.uniforms.dustColor.value.setHex(0xc5a059);
  }
}

export function animateDesk(deskGroup, time) {
  deskGroup.traverse(obj => {
    if (obj.userData.steamOffset !== undefined) {
      obj.position.y += Math.sin(time * 2 + obj.userData.steamOffset) * 0.0008;
      obj.material.opacity = 0.06 + Math.sin(time * 1.5 + obj.userData.steamOffset) * 0.04;
    }
    if (obj.userData.ledIndex !== undefined) {
      obj.material.opacity = 0.4 + Math.sin(time * 3 + obj.userData.ledIndex) * 0.4;
    }
    if (obj.material && obj.material.uniforms && obj.material.uniforms.time !== undefined) {
      obj.material.uniforms.time.value = time;
    }
  });
}
