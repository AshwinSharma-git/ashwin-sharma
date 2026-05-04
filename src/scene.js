import * as THREE from 'three';
import { createDesk, animateDesk, updateDeskTheme } from './desk.js';

// ── SCENE SETUP ──
const canvas = document.getElementById('main-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

let isDark = true;
let scrollProgress = 0;
let mouseX = 0, mouseY = 0;

document.addEventListener('mousemove', e => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ── LIGHTING ──
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); // Increased for better visibility
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffee, 3.5, 1000);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

// Light attached to camera to always softly illuminate the dark side of planets
const cameraLight = new THREE.PointLight(0xffffff, 1.2, 100);
camera.add(cameraLight);
scene.add(camera);

// ── TEXTURES ──
const textureLoader = new THREE.TextureLoader();
// High-res real earth textures
const txEarth = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg');
const txEarthNormal = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg');
const txClouds = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png');
const txMoon = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/moon_1024.jpg');

// ── STARS (Interactive Shader) ──
const starGeo = new THREE.BufferGeometry();
const starCount = 15000;
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);

for (let i = 0; i < starCount; i++) {
  const r = 150 + Math.random() * 800;
  let theta, phi;
  if (Math.random() > 0.3) {
    // Random scattered stars
    theta = Math.random() * Math.PI * 2;
    phi = Math.acos(2 * Math.random() - 1);
  } else {
    // Milky Way band clustering
    theta = Math.random() * Math.PI * 2;
    phi = Math.PI / 2 + (Math.random() - 0.5) * (Math.random() * 1.5);
  }

  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  starPos[i * 3 + 2] = r * Math.cos(phi);

  const brightness = 0.6 + Math.random() * 0.4;
  starColors[i * 3] = brightness;
  starColors[i * 3 + 1] = brightness * 0.95; // Slightly warm
  starColors[i * 3 + 2] = brightness * 0.9;
  
  starSizes[i] = Math.random() * 2.0; // Random twinkle phase/size
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));

const starMat = new THREE.ShaderMaterial({
  uniforms: {
    time: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uOpacity: { value: 1.0 }
  },
  vertexShader: `
    uniform float time;
    uniform vec2 uMouse;
    attribute vec3 color;
    attribute float aSize;
    varying vec3 vColor;
    varying float vTwinkle;
    
    void main() {
      vColor = color;
      vec3 pos = position;
      
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      vec4 projectedPos = projectionMatrix * mvPosition;
      vec2 screenPos = projectedPos.xy / projectedPos.w;
      
      float dist = distance(screenPos, uMouse);
      
      if (dist < 0.3) {
        float wave = sin(dist * 30.0 - time * 5.0) * (0.3 - dist);
        pos.x += wave * 50.0;
        pos.y += wave * 50.0;
        pos.z += wave * 50.0;
      }
      
      vTwinkle = 0.5 + 0.5 * sin(time * (1.0 + aSize) + pos.x * 0.05);
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      
      float baseSize = 350.0 * (1.0 + aSize * 0.5);
      gl_PointSize = (baseSize / -mvPosition.z) * vColor.r * (0.6 + 0.4 * vTwinkle);
    }
  `,
  fragmentShader: `
    uniform float uOpacity;
    varying vec3 vColor;
    varying float vTwinkle;
    void main() {
      float r = distance(gl_PointCoord, vec2(0.5));
      if (r > 0.5) discard;
      float alpha = smoothstep(0.5, 0.0, r);
      vec3 finalColor = vColor * (1.0 + vTwinkle * 0.5);
      gl_FragColor = vec4(finalColor, alpha * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});

const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ── SHADERS ──
const snoiseGLSL = `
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
`;

// ── SOLAR SYSTEM GROUP ──
const solarSystem = new THREE.Group();
scene.add(solarSystem);

// ── SUN (Realistic Plasma) ──
const sunMat = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() { vUv = uv; vPosition = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: `
    uniform float time;
    varying vec2 vUv;
    varying vec3 vPosition;
    ${snoiseGLSL}
    void main() {
      float n1 = snoise(vPosition * 0.4 + time * 0.3);
      float n2 = snoise(vPosition * 1.5 - time * 0.5);
      float n3 = snoise(vPosition * 4.0 + time * 0.2);
      float n = (n1 + n2 * 0.5 + n3 * 0.25);
      
      vec3 color1 = vec3(1.0, 0.95, 0.6); // Core hot yellow/white
      vec3 color2 = vec3(1.0, 0.4, 0.0);  // Mid orange/red
      vec3 color3 = vec3(0.5, 0.0, 0.0);  // Edge deep red
      
      vec3 finalColor = mix(color3, color2, smoothstep(-0.6, 0.2, n));
      finalColor = mix(finalColor, color1, smoothstep(0.2, 0.9, n));
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `,
  uniforms: { time: { value: 0 } }
});
const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 64), sunMat);
solarSystem.add(sun);

// Realistic Sun Corona (Replaces basic glows)
const canvas2 = document.createElement('canvas');
canvas2.width = 256; canvas2.height = 256;
const ctx2 = canvas2.getContext('2d');
const gradient = ctx2.createRadialGradient(128, 128, 20, 128, 128, 128);
gradient.addColorStop(0, 'rgba(255, 200, 100, 1)');
gradient.addColorStop(0.2, 'rgba(255, 100, 0, 0.8)');
gradient.addColorStop(0.5, 'rgba(100, 20, 0, 0.4)');
gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx2.fillStyle = gradient;
ctx2.fillRect(0, 0, 256, 256);
const coronaTex = new THREE.CanvasTexture(canvas2);
const coronaMat = new THREE.SpriteMaterial({ map: coronaTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
const sunCorona = new THREE.Sprite(coronaMat);
sunCorona.scale.set(35, 35, 1);
solarSystem.add(sunCorona);

// ── PLANETS (Unified System) ──
const planets = [];

function createPlanetMaterial(baseColor, timeMult, type) {
  let extraLogic = '';
  if (type === 'jupiter') {
    extraLogic = `
      float band = sin(vPos.y * 3.0 + snoise(vPos * 2.0) * 2.0);
      n += band * 0.5;
    `;
  } else if (type === 'mars') {
    extraLogic = `
      n = snoise(vPos * 3.0) * 0.5 + snoise(vPos * 8.0) * 0.25;
    `;
  }

  return new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vPos; varying vec3 vNormal; void main() { vPos = position; vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float time;
      varying vec3 vPos;
      varying vec3 vNormal;
      ${snoiseGLSL}
      void main() {
        float n = snoise(vPos * 2.0 + time * ${timeMult});
        ${extraLogic}
        vec3 base = vec3(${baseColor});
        vec3 color = mix(base * 0.6, base * 1.3, n * 0.5 + 0.5);
        
        vec3 lightDir = normalize(vec3(0.0, 0.0, 1.0)); // Fake sun dir in local space? 
        // Actually, in world space sun is at 0,0,0. We need world position to calculate accurate lighting.
        // We will just use a generic light direction for procedural planets to keep it simple and beautiful.
        float diff = max(dot(vNormal, normalize(vec3(1.0, 0.5, 1.0))), 0.05);
        
        gl_FragColor = vec4(color * (diff * 0.8 + 0.2), 1.0);
      }
    `,
    uniforms: { time: { value: 0 } }
  });
}

// ── EARTH SETUP ──
// Earth is now just another planet in the system!
const R = 4; // Earth Radius
const earthGeo = new THREE.SphereGeometry(R, 128, 128);
const earthMat = new THREE.MeshPhongMaterial({
  map: txEarth,
  normalMap: txEarthNormal,
  specular: new THREE.Color(0x333333),
  shininess: 25,
});
const earthMesh = new THREE.Mesh(earthGeo, earthMat);

// Earth Clouds
const cloudsGeo = new THREE.SphereGeometry(R + 0.05, 64, 64);
const cloudsMat = new THREE.MeshLambertMaterial({
  map: txClouds,
  transparent: true,
  opacity: 0.65,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
earthMesh.add(cloudsMesh);

// Earth Atmosphere
const atmosGeo = new THREE.SphereGeometry(R + 0.15, 64, 64);
const atmosMat = new THREE.MeshBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.15, side: THREE.BackSide, blending: THREE.AdditiveBlending });
earthMesh.add(new THREE.Mesh(atmosGeo, atmosMat));

// Helper: CORRECT Lat/Lon to Vector3 mapping
function getPosFromLatLon(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = lon * (Math.PI / 180);
  const x = radius * Math.sin(phi) * Math.cos(theta);
  const z = -radius * Math.sin(phi) * Math.sin(theta); // Negative Z for standard Three.js UV
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Removed explicit markers, retaining only the position for camera targeting
const haryanaPos = getPosFromLatLon(29, 76, R + 0.05);

// Setup Earth's orbital parameters
earthMesh.userData = { name: 'Earth', dist: 35, speed: 0.005, angle: Math.PI / 4, isEarth: true };
solarSystem.add(earthMesh);
planets.push(earthMesh);

// ── MOON ──
const moonGeo = new THREE.SphereGeometry(1.0, 64, 64);
const moonMat = new THREE.MeshPhongMaterial({ map: txMoon, shininess: 5 });
const moonMesh = new THREE.Mesh(moonGeo, moonMat);
moonMesh.userData = { angle: 0, dist: 12, speed: 0.012 };
earthMesh.add(moonMesh);

const PLANET_DATA = [
  { name: 'Mercury', radius: 0.6, dist: 12, speed: 0.015, color: '0.6, 0.6, 0.6', tm: '0.01', type: 'normal' },
  { name: 'Venus', radius: 1.2, dist: 20, speed: 0.01, color: '0.9, 0.6, 0.2', tm: '0.05', type: 'normal' },
  // Earth is at dist 35
  { name: 'Mars', radius: 0.9, dist: 48, speed: 0.004, color: '0.8, 0.3, 0.1', tm: '0.02', type: 'mars' },
  { name: 'Jupiter', radius: 3.5, dist: 65, speed: 0.002, color: '0.8, 0.7, 0.6', tm: '0.03', type: 'jupiter' },
  { name: 'Saturn', radius: 2.8, dist: 85, speed: 0.001, color: '0.9, 0.8, 0.5', tm: '0.02', type: 'normal', rings: true },
];

PLANET_DATA.forEach(pd => {
  const orbit = new THREE.Mesh(new THREE.RingGeometry(pd.dist - 0.05, pd.dist + 0.05, 128), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, side: THREE.DoubleSide }));
  orbit.rotation.x = -Math.PI / 2;
  solarSystem.add(orbit);

  const mat = createPlanetMaterial(pd.color, pd.tm, pd.type);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(pd.radius, 64, 64), mat);
  mesh.userData = { ...pd, angle: Math.random() * Math.PI * 2 };
  solarSystem.add(mesh);

  if (pd.rings) {
    const ringGeo = new THREE.RingGeometry(pd.radius * 1.5, pd.radius * 2.4, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd4b87a, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2.5;
    mesh.add(ring);
  }
  planets.push(mesh);
});

// ── ASTEROIDS (Instanced) ──
const asteroidGeo = new THREE.IcosahedronGeometry(0.5, 1);
const posAttribute = asteroidGeo.attributes.position;
for (let i = 0; i < posAttribute.count; i++) {
  const noise = 1 + (Math.random() - 0.5) * 0.5;
  posAttribute.setXYZ(i, posAttribute.getX(i) * noise, posAttribute.getY(i) * noise, posAttribute.getZ(i) * noise);
}
asteroidGeo.computeVertexNormals();
const asteroidMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 });
const asteroidCount = 800;
const asteroids = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
const asteroidData = [];
const dummy = new THREE.Object3D();
for (let i = 0; i < asteroidCount; i++) {
  const dist = 52 + Math.random() * 8; // Between Mars(48) and Jupiter(65)
  const angle = Math.random() * Math.PI * 2;
  const speed = 0.002 + Math.random() * 0.002;
  const yOffset = (Math.random() - 0.5) * 4;
  const scale = 0.2 + Math.random() * 0.4;
  asteroidData.push({ dist, angle, speed, yOffset, scale, rotX: 0, rotY: 0, rotSX: (Math.random() - 0.5) * 0.1, rotSY: (Math.random() - 0.5) * 0.1 });
}
solarSystem.add(asteroids);

// Earth Orbit Ring
const earthOrbit = new THREE.Mesh(new THREE.RingGeometry(35 - 0.05, 35 + 0.05, 128), new THREE.MeshBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide }));
earthOrbit.rotation.x = -Math.PI / 2;
solarSystem.add(earthOrbit);

// ── 3D INTERACTIVE OBJECTS (Content Phase) ──
const contentGroup = new THREE.Group();
scene.add(contentGroup);

const deskGroup = new THREE.Group();

// Create realistic desk scene from module
const deskResult = createDesk(deskGroup);
let deskScreen = deskResult.deskScreen;

contentGroup.add(deskGroup);

const isroGroup = new THREE.Group();
const rocketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 4, 16), new THREE.MeshPhongMaterial({ color: 0xdddddd, shininess: 50 }));
isroGroup.add(rocketBody);
const nose = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 16), new THREE.MeshPhongMaterial({ color: 0xff6600 }));
nose.position.y = 2.6;
isroGroup.add(nose);
const flame = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 12), new THREE.MeshBasicMaterial({ color: 0xff4400, transparent: true, opacity: 0.8 }));
flame.position.y = -3;
flame.rotation.x = Math.PI;
isroGroup.add(flame);
contentGroup.add(isroGroup);

const contactLaptopGroup = new THREE.Group();
contactLaptopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 2), new THREE.MeshPhongMaterial({ color: 0x333333 })));
const screenMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2, 0.1), new THREE.MeshPhongMaterial({ color: 0x111111, emissive: 0x002244, emissiveIntensity: 0.5 }));
screenMesh.position.set(0, 1, -0.95);
screenMesh.rotation.x = -0.2;
contactLaptopGroup.add(screenMesh);
contentGroup.add(contactLaptopGroup);

// ── RESIZE & SCROLL CACHE ──
let totalScrollHeight = 1;
let aboutStart = 0.5;

function updateScrollMetrics() {
  totalScrollHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const aboutEl = document.getElementById('about');
  if (aboutEl) {
    // Trigger transition precisely when the About Me section begins to enter the viewport
    let offset = aboutEl.offsetTop;

    // Fallback if offsetTop is 0 (relative parent issue)
    if (offset === 0) {
      const rect = aboutEl.getBoundingClientRect();
      offset = rect.top + window.scrollY;
    }

    // Start when it's halfway up the screen or entering
    aboutStart = Math.max(0, (offset - window.innerHeight * 0.8) / totalScrollHeight);
  }
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateScrollMetrics();
});

// Initial call
setTimeout(updateScrollMetrics, 500);

// ── ANIMATION LOOP ──
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  let deskT = 0;
  let laptopZoomT = 0;

  // Phase 1: Zoom to Earth completes exactly at aboutStart
  const zoomPhaseLength = Math.max(0.1, aboutStart - 0.15);
  const zoomT = Math.min(1, Math.max(0, (scrollProgress - 0.15) / zoomPhaseLength));

  if (scrollProgress > aboutStart) {
    // We use the 300vh height of #about to do a super slow, smooth transition
    // phase1 is roughly 150vh, phase2 is 150vh
    const phase1 = 0.15;
    const phase2 = 0.15;

    deskT = Math.min(1, (scrollProgress - aboutStart) / phase1);
    laptopZoomT = Math.max(0, Math.min(1, (scrollProgress - (aboutStart + phase1)) / phase2));
  }

  // Sync HTML overlay with laptop zoom
  const overlay = document.getElementById('laptop-overlay');
  if (overlay) {
    if (laptopZoomT > 0.8) {
      overlay.style.opacity = (laptopZoomT - 0.8) / 0.2;
      overlay.style.pointerEvents = laptopZoomT > 0.98 ? 'auto' : 'none';
      overlay.style.transform = `translate(-50%, ${-40 - (laptopZoomT - 0.8) * 50}%)`;
    } else {
      overlay.style.opacity = 0;
      overlay.style.pointerEvents = 'none';
    }
  }

  sunMat.uniforms.time.value = t;
  starMat.uniforms.time.value = t;
  starMat.uniforms.uMouse.value.set(mouseX, mouseY * -1); // Invert Y for correct screen mapping

  planets.forEach(p => { if (p.material && p.material.uniforms) p.material.uniforms.time.value = t; });

  // Update Orbital Positions
  planets.forEach(p => {
    // Completely stop orbit when zoomed in
    const orbitSpeedMult = Math.max(0, 1 - zoomT * 3.0);
    p.userData.angle += p.userData.speed * orbitSpeedMult;

    if (p.userData.isEarth) {
      const oX = Math.cos(p.userData.angle) * p.userData.dist;
      const oZ = Math.sin(p.userData.angle) * p.userData.dist;
      const oY = 0;

      const easeDesk = 1 - Math.pow(1 - deskT, 3);

      const standLocalPos = new THREE.Vector3(-5, 1.6, -1.5); // updated for larger torus
      const deskGroupY = THREE.MathUtils.lerp(-10, 0, easeDesk);
      const currentDeskRotY = mouseX * 0.1 * (1 - laptopZoomT);

      const targetPos = standLocalPos.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), currentDeskRotY);
      targetPos.y += deskGroupY;

      p.position.x = THREE.MathUtils.lerp(oX, targetPos.x, easeDesk);
      p.position.y = THREE.MathUtils.lerp(oY, targetPos.y, easeDesk);
      p.position.z = THREE.MathUtils.lerp(oZ, targetPos.z, easeDesk);

      const targetScale = 0.275;
      const scale = THREE.MathUtils.lerp(1.0, targetScale, easeDesk);
      p.scale.setScalar(scale);

      if (zoomT === 0) {
        p.rotation.y += 0.005; // Normal day/night cycle
        p.userData.spinAngle = p.rotation.y;
        p.rotation.x = 0;
      } else {
        const targetRot = -166 * Math.PI / 180;
        let diff = (targetRot - p.userData.spinAngle) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;

        const easeT = 1 - Math.pow(1 - zoomT, 3);
        p.rotation.y = p.userData.spinAngle + diff * easeT;
        p.rotation.x = (25 * Math.PI / 180) * easeT;

        if (deskT > 0) {
          p.rotation.y += t * 0.5 * deskT;
          p.rotation.x = THREE.MathUtils.lerp((25 * Math.PI / 180) * easeT, 0, deskT);
        }
      }
      cloudsMesh.rotation.y = p.rotation.y + t * 0.01;

      moonMesh.scale.setScalar(1 - easeDesk);

      if (zoomT === 0) {
        moonMesh.userData.angle += moonMesh.userData.speed;
        moonMesh.userData.spinAngle = moonMesh.userData.angle;
      } else {
        const targetMoonAngle = Math.PI * 0.2; // Perfectly picturesque position upper right
        let mDiff = (targetMoonAngle - moonMesh.userData.spinAngle) % (Math.PI * 2);
        if (mDiff > Math.PI) mDiff -= Math.PI * 2;
        if (mDiff < -Math.PI) mDiff += Math.PI * 2;
        const easeT = 1 - Math.pow(1 - zoomT, 3);
        moonMesh.userData.angle = moonMesh.userData.spinAngle + mDiff * easeT;
      }
      moonMesh.position.x = Math.cos(moonMesh.userData.angle) * moonMesh.userData.dist;
      moonMesh.position.z = Math.sin(moonMesh.userData.angle) * moonMesh.userData.dist;
      moonMesh.position.y = Math.sin(moonMesh.userData.angle * 2.0) * 4.0; // Orbital tilt
      moonMesh.rotation.y += 0.005;

    } else {
      p.position.x = Math.cos(p.userData.angle) * p.userData.dist;
      p.position.z = Math.sin(p.userData.angle) * p.userData.dist;
      p.rotation.y += 0.01 * orbitSpeedMult;
    }
  });

  // Update Asteroids
  if (asteroids) {
    const orbitSpeedMult = Math.max(0, 1 - zoomT * 3.0);
    const v = new THREE.Vector3();
    for (let i = 0; i < asteroidCount; i++) {
      const data = asteroidData[i];
      data.angle += data.speed * orbitSpeedMult;
      data.rotX += data.rotSX * orbitSpeedMult;
      data.rotY += data.rotSY * orbitSpeedMult;

      const baseX = Math.cos(data.angle) * data.dist;
      const baseZ = Math.sin(data.angle) * data.dist;

      // Interactive mouse wave
      let waveY = 0;
      v.set(baseX, data.yOffset, baseZ);
      v.project(camera);
      const dx = v.x - mouseX;
      const dy = v.y - (mouseY * -1);
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 0.4 && v.z < 1.0) {
        waveY = Math.sin(dist * 25.0 - t * 5.0) * (0.4 - dist) * 8.0;
      }

      dummy.position.set(baseX, data.yOffset + waveY, baseZ);
      dummy.rotation.set(data.rotX, data.rotY, 0);
      dummy.scale.setScalar(data.scale);
      dummy.updateMatrix();
      asteroids.setMatrixAt(i, dummy.matrix);
    }
    asteroids.instanceMatrix.needsUpdate = true;
  }

  sunCorona.scale.setScalar((1 + Math.sin(t * 2.0) * 0.05) * 35);

  // ── PHASE LOGIC ──
  // 0.0 - 0.15: Solar System View
  // 0.15 - aboutStart: Continuous Zoom to Earth
  // aboutStart - 1.0: Content

  // Base Solar System Camera Position
  const solarCamPos = new THREE.Vector3(mouseX * 5, 20 + mouseY * -3, 90);
  const solarLookAt = new THREE.Vector3(0, 0, 0); // Looking at Sun

  const oX = Math.cos(earthMesh.userData.angle) * earthMesh.userData.dist;
  const oZ = Math.sin(earthMesh.userData.angle) * earthMesh.userData.dist;

  const earthCamWorld = new THREE.Vector3(
    oX + mouseX * 0.5,
    0 + mouseY * -0.5,
    oZ + 8.5
  );

  if (scrollProgress < aboutStart) {
    solarSystem.visible = true;
    contentGroup.visible = false;
    starMat.uniforms.uOpacity.value = isDark ? 1 : 0.2;

    const hideScale = Math.max(0, 1 - zoomT * 2.5);
    sun.scale.setScalar(hideScale);
    sunCorona.material.opacity = hideScale;
    earthOrbit.visible = hideScale > 0;
    asteroids.scale.setScalar(hideScale);
    planets.forEach(p => {
      if (!p.userData.isEarth) p.scale.setScalar(hideScale);
    });

    const easeT = 1 - Math.pow(1 - zoomT, 3);
    camera.position.lerpVectors(solarCamPos, earthCamWorld, easeT);
    const lookTarget = new THREE.Vector3().lerpVectors(solarLookAt, earthMesh.position, easeT);
    camera.lookAt(lookTarget);

  } else {
    // Content Phase
    let postAboutProgress = scrollProgress - (aboutStart + 0.35);
    const contentT = postAboutProgress > 0 ? postAboutProgress / 0.5 : 0;

    if (contentT < 0.2) {
      solarSystem.visible = true; // Keep earth visible as globe
      contentGroup.visible = true;
      deskGroup.visible = true;
      isroGroup.visible = false;
      contactLaptopGroup.visible = false;

      sun.scale.setScalar(0);
      sunCorona.material.opacity = 0;
      earthOrbit.visible = false;
      asteroids.scale.setScalar(0);
      planets.forEach(p => {
        if (!p.userData.isEarth) p.scale.setScalar(0);
      });

      const easeDesk = 1 - Math.pow(1 - deskT, 3);
      deskGroup.position.y = THREE.MathUtils.lerp(-10, 0, easeDesk);
      deskGroup.rotation.y = mouseX * 0.1 * (1 - laptopZoomT);

      // Camera positioning - elevated angle to showcase desk components
      const deskCamPos = new THREE.Vector3(0 + mouseX * 1.5, 5 + mouseY * -1, 11);
      const deskLookAt = new THREE.Vector3(0, 1, 0);

      // Perfectly perpendicular to the laptop lid (x: -0.15, y: -0.1)
      // Adjust camera distance backwards if on a mobile screen to fit the laptop horizontally
      const aspect = window.innerWidth / window.innerHeight;
      const zoomOffset = aspect < 1.0 ? 1.5 + (1.0 - aspect) * 2.0 : 0; 
      const laptopCamPos = new THREE.Vector3(0.49, 1.18 + zoomOffset * 0.2, -0.91 + zoomOffset);
      const laptopLookAt = new THREE.Vector3(0.64, 1.40, -2.38);

      let targetCamPos = new THREE.Vector3();
      let targetLookAt = new THREE.Vector3();

      if (deskT < 1.0) {
        targetCamPos.lerpVectors(earthCamWorld, deskCamPos, easeDesk);
        targetLookAt.lerpVectors(earthMesh.position, deskLookAt, easeDesk);
      } else {
        const easeLaptop = 1 - Math.pow(1 - laptopZoomT, 3);
        targetCamPos.lerpVectors(deskCamPos, laptopCamPos, easeLaptop);
        targetLookAt.lerpVectors(deskLookAt, laptopLookAt, easeLaptop);
      }

      camera.position.copy(targetCamPos);
      camera.lookAt(targetLookAt);

    } else if (contentT < 0.6) {
      solarSystem.visible = false;
      contentGroup.visible = true;
      deskGroup.visible = false;
      isroGroup.visible = true;
      contactLaptopGroup.visible = false;

      isroGroup.rotation.y = t * 0.2 + mouseX * 0.5;
      isroGroup.position.set(-10, Math.sin(t * 0.8) * 0.5, 0);
      flame.material.opacity = 0.5 + Math.sin(t * 10) * 0.3;
      camera.position.set(-10 + mouseX * 2, 2 + mouseY * -1, 12);
      camera.lookAt(isroGroup.position);

    } else {
      solarSystem.visible = false;
      contentGroup.visible = true;
      deskGroup.visible = false;
      isroGroup.visible = false;
      contactLaptopGroup.visible = true;

      contactLaptopGroup.rotation.y = t * 0.15 + mouseX * 0.4;
      contactLaptopGroup.position.set(10, Math.sin(t) * 0.3, 0);
      camera.position.set(10 + mouseX * 2, 2 + mouseY * -1, 8);
      camera.lookAt(contactLaptopGroup.position);
    }
  }

  stars.rotation.y += 0.0002;
  animateDesk(deskGroup, t);
  renderer.render(scene, camera);
}

animate();

export function updateScroll(progress) {
  scrollProgress = progress;
}

export function setTheme(dark) {
  isDark = dark;
  if (dark) {
    scene.background = null;
    ambientLight.intensity = 0.4;
    ambientLight.color.setHex(0xffffff);
    starMat.uniforms.uOpacity.value = 1;
    sunLight.intensity = 3.5;
  } else {
    scene.background = new THREE.Color(0xf0ebe0);
    ambientLight.intensity = 0.8;
    ambientLight.color.setHex(0xffffff);
    starMat.uniforms.uOpacity.value = 0.05;
    sunLight.intensity = 4.0;
  }
  updateDeskTheme(deskResult, dark);
}
