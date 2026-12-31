import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {staticFile} from 'remotion';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, x) => a + (b - a) * x;
// seeded rng
let seed = 42;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const woodTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4a2f1c'; g.fillRect(0, 0, w, h);
  for (let p = 0; p < 6; p++) {
    g.fillStyle = `rgb(${66 + rnd() * 22},${42 + rnd() * 14},${24 + rnd() * 8})`;
    g.fillRect(0, p * h / 6, w, h / 6 - 3);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(30,17,8,${0.12 + rnd() * 0.25})`;
      g.lineWidth = 1 + rnd() * 2;
      g.beginPath();
      const y = p * h / 6 + rnd() * h / 6;
      g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rnd() * 6 - 3, w * 0.7, y + rnd() * 6 - 3, w, y);
      g.stroke();
    }
  }
});
const wallTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3d4149'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${20 + rnd() * 60},${24 + rnd() * 60},${30 + rnd() * 60},0.16)`;
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, h - 40, w, 40);
});
const letterTex = canvasTex(640, 800, (g, w, h) => {
  g.fillStyle = '#efe3cb'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(160,130,90,${rnd() * 0.14})`;
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.strokeStyle = 'rgba(120,90,60,0.35)'; g.lineWidth = 3;
  g.strokeRect(26, 26, w - 52, h - 52);
  g.fillStyle = '#3c2c1e'; g.textAlign = 'center';
  g.font = 'italic 54px Georgia, serif';
  g.fillText('Untuk anakku,', w / 2, 170);
  g.font = 'italic 43px Georgia, serif';
  const lines = ['Jika suatu hari kamu', 'merasa sendirian,', 'ingatlah bahwa Ibu', 'selalu mencintaimu.'];
  lines.forEach((l, i) => g.fillText(l, w / 2, 300 + i * 78));
  g.font = 'italic 46px Georgia, serif';
  g.fillText('— Ibu', w / 2, 700);
});
const photoTex = canvasTex(400, 500, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c9a877'); grad.addColorStop(1, '#7a5c3e');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  // soft silhouettes: mother + child, memory photo
  g.fillStyle = 'rgba(46,30,20,0.88)';
  g.beginPath(); g.arc(165, 190, 52, 0, 7); g.fill(); // mother head
  g.beginPath(); g.ellipse(165, 360, 78, 130, 0, 0, 7); g.fill(); // body
  g.beginPath(); g.arc(268, 300, 36, 0, 7); g.fill(); // child head
  g.beginPath(); g.ellipse(268, 420, 52, 88, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(46,30,20,0.88)'; g.lineWidth = 20; g.lineCap = 'round';
  g.beginPath(); g.moveTo(205, 320); g.quadraticCurveTo(250, 350, 258, 380); g.stroke();
  const vg = g.createRadialGradient(w/2, h/2, 80, w/2, h/2, 360);
  vg.addColorStop(0, 'rgba(255,230,190,0.18)'); vg.addColorStop(1, 'rgba(30,18,8,0.55)');
  g.fillStyle = vg; g.fillRect(0, 0, w, h);
});

export async function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
  renderer.setSize(540, 960, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x0a101d, 0.055);
  const camera = new THREE.PerspectiveCamera(52, 720 / 1280, 0.05, 60);

  scene.add(new THREE.AmbientLight(0x2a3852, 0.5));
  const moon = new THREE.DirectionalLight(0x7fa8e0, 1.5);
  moon.position.set(3.5, 3.2, -1); scene.add(moon);
  const lampLight = new THREE.PointLight(0xffb45e, 8, 6, 1.9);
  lampLight.position.set(1.05, 1.25, -1.55); scene.add(lampLight);
  const revealLight = new THREE.PointLight(0xffc98a, 0, 6, 1.6);
  revealLight.position.set(0, 1.5, -2.2); scene.add(revealLight);
  const phoneLight = new THREE.PointLight(0xbfe0ff, 0, 3.5, 1.7);
  phoneLight.position.set(0.75, 0.85, -1.35); scene.add(phoneLight);

  const std = (o) => new THREE.MeshStandardMaterial(o);
  // room shell
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 10),
    std({map: woodTex, roughness: 0.62, metalness: 0.05}));
  woodTex.repeat.set(3, 3);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1); scene.add(floor);
  const wallMat = std({map: wallTex, roughness: 0.95});
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.6), wallMat);
  backWall.position.set(0, 1.8, -3.65); scene.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.6), wallMat);
  leftWall.rotation.y = Math.PI / 2; leftWall.position.set(-2.6, 1.8, -1); scene.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.6), wallMat);
  rightWall.rotation.y = -Math.PI / 2; rightWall.position.set(2.6, 1.8, -1); scene.add(rightWall);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9, 10), std({color: 0x232830, roughness: 1}));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.15, -1); scene.add(ceil);
  // rug
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4),
    std({color: 0x4a3238, roughness: 1}));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -1.1); scene.add(rug);

  // window with rain (right back)
  const winGroup = new THREE.Group(); winGroup.position.set(1.55, 1.85, -3.6); scene.add(winGroup);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.7),
    std({color: 0x16283f, emissive: 0x2c4d78, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.3}));
  winGroup.add(glass);
  const frameMat = std({color: 0x2c1d12, roughness: 0.7});
  [[0, 0.88, 1.27, 0.07], [0, -0.88, 1.27, 0.07], [-0.6, 0, 0.07, 1.82], [0.6, 0, 0.07, 1.82], [0, 0, 0.045, 1.7], [0, 0, 1.15, 0.045]]
    .forEach(([x, y, w, h]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), frameMat);
      m.position.set(x, y, 0.03); winGroup.add(m);
    });
  // rain streaks on glass
  const rainGeo = new THREE.BufferGeometry();
  const rainN = 220, rainPos = new Float32Array(rainN * 3), rainSeed = [];
  for (let i = 0; i < rainN; i++) {
    rainSeed.push({x: (rnd() - 0.5) * 1.05, y: rnd() * 1.65, v: 0.25 + rnd() * 0.7});
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({
    color: 0xaac8e8, size: 0.016, transparent: true, opacity: 0.75}));
  rain.position.z = 0.045; winGroup.add(rain);
  // moon glow disc
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24),
    new THREE.MeshBasicMaterial({color: 0xdfeaf8, transparent: true, opacity: 0.85}));
  moonDisc.position.set(0.32, 0.52, 0.012); winGroup.add(moonDisc);

  // photo frame on back wall
  const photo = new THREE.Group(); photo.position.set(-1.55, 1.95, -3.6); scene.add(photo);
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.04), frameMat); photo.add(pFrame);
  const pImg = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.68),
    std({map: photoTex, roughness: 0.55}));
  pImg.position.z = 0.025; photo.add(pImg);

  // GLB assets
  const loader = new GLTFLoader();
  const load = async (name) => (await loader.loadAsync(staticFile(name))).scene;
  const [bed, meja, lampu, lemari, pintuLemari, pintu, kotak, tutup] = await Promise.all(
    ['tempat-tidur.glb', 'meja.glb', 'lampu.glb', 'lemari.glb', 'pintu-lemari.glb', 'pintu.glb', 'kotak.glb', 'tutup-kotak.glb'].map(load));
  [bed, meja, lemari, pintuLemari, pintu, kotak, tutup].forEach((o)=>o.traverse((m)=>{if(m.isMesh&&m.material&&m.material.color)m.material.color.multiplyScalar(0.62);}));
  bed.scale.z = -1; bed.position.set(-1.35, 0, -1.7); bed.rotation.y = 0.12; scene.add(bed);
  meja.scale.z = -1; meja.position.set(1.05, 0, -1.55); scene.add(meja);
  lampu.position.set(1.18, 0.66, -1.68); scene.add(lampu);
  // wardrobe center-back; GLB front faces +z after Y-up export
  lemari.scale.z = -1; lemari.position.set(-0.15, 0, -3.25); scene.add(lemari);
  const doorL = new THREE.Group(); doorL.position.set(-0.87, 0.06, -2.93); scene.add(doorL);
  pintuLemari.scale.z = -1; doorL.add(pintuLemari);
  const pintuR = pintuLemari.clone(); pintuR.scale.x = -1; pintuR.scale.z = -1;
  const doorR = new THREE.Group(); doorR.position.set(0.57, 0.06, -2.93); scene.add(doorR);
  doorR.add(pintuR);
  // room door (hallway shot) on right wall area
  const roomDoor = new THREE.Group(); roomDoor.position.set(1.7, 0, -3.55); scene.add(roomDoor);
  roomDoor.add(pintu);
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.12),
    new THREE.MeshBasicMaterial({color: 0xffc98a, transparent: true, opacity: 0}));
  doorGlow.position.set(2.16, 1.06, -3.58); scene.add(doorGlow);
  // box inside wardrobe on shelf
  kotak.scale.z = -1; kotak.position.set(0.18, 0.66, -3.18); kotak.rotation.y = -0.15; scene.add(kotak);
  const lid = new THREE.Group(); lid.position.set(0.18, 0.86, -3.34); scene.add(lid);
  tutup.scale.z = -1; tutup.position.set(0, 0, 0); lid.add(tutup);
  // letter plane rising from box
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.65),
    std({map: letterTex, roughness: 0.85, side: THREE.DoubleSide,
      emissive: 0xffe9c4, emissiveMap: letterTex, emissiveIntensity: 0.22}));
  letter.position.set(0.18, 0.9, -3.05); letter.rotation.x = -0.25; scene.add(letter);

  // phone on table
  const phone = new THREE.Group(); phone.position.set(0.82, 0.685, -1.38); phone.rotation.set(-Math.PI / 2 + 0.25, 0, 0.35); scene.add(phone);
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.175, 0.01),
    std({color: 0x111318, roughness: 0.35, metalness: 0.6}));
  phone.add(phoneBody);
  const screenMat = std({color: 0x0a141f, emissive: 0x9fc8ee, emissiveIntensity: 0.06, roughness: 0.3});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.076, 0.163), screenMat);
  screen.position.z = 0.006; phone.add(screen);

  // silhouette man (back to camera, realistic proportions, no face)
  const man = new THREE.Group(); scene.add(man);
  const cloth = std({color: 0x1d2129, roughness: 0.92});
  const skin = std({color: 0x4f3828, roughness: 0.8});
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.52, 6, 14), cloth);
  torso.position.y = 1.12; torso.scale.set(1.15, 1, 0.72); man.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), skin);
  head.position.y = 1.68; head.scale.set(0.92, 1.12, 0.98); man.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16),
    std({color: 0x14100d, roughness: 0.95}));
  hair.position.set(0, 1.715, -0.022); hair.scale.set(0.95, 1.05, 1); man.add(hair);
  const mkArm = (side) => {
    const g = new THREE.Group(); g.position.set(0.26 * side, 1.42, 0); man.add(g);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.3, 5, 10), cloth);
    upper.position.y = -0.19; g.add(upper);
    const fore = new THREE.Group(); fore.position.y = -0.38; g.add(fore);
    const fm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.26, 5, 10), skin);
    fm.position.y = -0.16; fore.add(fm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), skin);
    hand.position.y = -0.36; hand.scale.set(0.85, 1.25, 0.5); fore.add(hand);
    return {g, fore};
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const mkLeg = (side) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.62, 5, 10),
      std({color: 0x171a20, roughness: 0.95}));
    leg.position.set(0.12 * side, 0.46, 0); man.add(leg); return leg;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  // contact shadow blob
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.45}));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; scene.add(blob);

  // dust motes
  const dustGeo = new THREE.BufferGeometry();
  const dustN = 260, dustPos = new Float32Array(dustN * 3), dustSeed = [];
  for (let i = 0; i < dustN; i++) dustSeed.push({x: (rnd() - 0.5) * 4, y: rnd() * 2.6, z: -3.4 + rnd() * 4.5, p: rnd() * 7});
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffe2b0, size: 0.011, transparent: true, opacity: 0.4}));
  scene.add(dust);

  // camera keyframes: [t, pos, look]
  const shots = [
    [0,   [0.35, 1.75, 3.1],   [-0.25, 1.0, -2.2]],
    [8,   [0.1, 1.5, 1.3], [0.1, 0.95, -1.9]],
    [14.5,[0.55, 1.05, -0.35],[0.82, 0.72, -1.42]],
    [22,  [0.3, 1.3, 0.4],    [0.2, 1.1, -2.4]],
    [30,  [-0.55, 1.5, 0.2],  [-1.5, 1.85, -3.6]],
    [35,  [0.1, 1.55, 2.3],   [1.2, 1.25, -3.4]],
    [38.5,[0.85, 1.5, -0.5],  [1.9, 1.15, -3.55]],
    [42.5,[-0.05, 1.5, -0.45],[-0.05, 1.1, -3.25]],
    [46,  [0.02, 1.3, -1.55],[0.15, 1.0, -3.1]],
    [51,  [0.18, 1.24, -1.98],[0.18, 1.14, -3.05]],
    [59,  [0.18, 1.26, -1.85],[0.18, 1.14, -3.05]],
    [63,  [0.18, 1.3, -1.7],  [0.18, 1.15, -3.05]],
  ];
  const camAt = (t) => {
    let i = 0;
    while (i < shots.length - 2 && t > shots[i + 1][0]) i++;
    const [t0, p0, l0] = shots[i], [t1, p1, l1] = shots[i + 1];
    const x = seg(t, t0, t1);
    camera.position.set(lerp(p0[0], p1[0], x), lerp(p0[1], p1[1], x), lerp(p0[2], p1[2], x));
    // handheld micro-shake, deterministic
    camera.position.x += Math.sin(t * 1.7) * 0.008;
    camera.position.y += Math.sin(t * 2.3 + 1) * 0.006;
    camera.lookAt(lerp(l0[0], l1[0], x), lerp(l0[1], l1[1], x), lerp(l0[2], l1[2], x));
  };

  const update = (t) => {
    camAt(t);
    // rain fall
    const rp = rain.geometry.attributes.position.array;
    rainSeed.forEach((s, i) => {
      rp[i * 3] = s.x; rp[i * 3 + 1] = 0.82 - ((s.y + t * s.v) % 1.65); rp[i * 3 + 2] = 0;
    });
    rain.geometry.attributes.position.needsUpdate = true;
    const dp = dust.geometry.attributes.position.array;
    dustSeed.forEach((s, i) => {
      dp[i * 3] = s.x + Math.sin(t * 0.3 + s.p) * 0.08;
      dp[i * 3 + 1] = s.y + Math.sin(t * 0.22 + s.p * 2) * 0.06;
      dp[i * 3 + 2] = s.z;
    });
    dust.geometry.attributes.position.needsUpdate = true;
    // lamp flicker subtle + phone glow pulses at notifications
    lampLight.intensity = 7.5 + Math.sin(t * 13) * 0.35 + Math.sin(t * 47) * 0.2;
    const pulses = [4.6, 16.9, 31.6, 54.6].map((s) => Math.exp(-Math.max(0, t - s) * 1.4) * (t >= s ? 1 : 0));
    const pulse = Math.max(...pulses);
    const screenOn = 0.06 + seg(t, 4.6, 5.0) * 0.9;
    screenMat.emissiveIntensity = screenOn + pulse * 1.6;
    phoneLight.intensity = seg(t, 4.6, 5.0) * 2.2 + pulse * 5;
    // door opens 37.4-38.6, wardrobe doors 40.0-41.8, lid 42.8-44.2
    roomDoor.rotation.y = -seg(t, 37.4, 38.6) * 1.85;
    doorGlow.material.opacity = seg(t, 37.4, 38.6) * 0.5;
    const wo = seg(t, 40.0, 41.8);
    doorL.rotation.y = -wo * 1.9;
    doorR.rotation.y = wo * 1.9;
    lid.rotation.x = -seg(t, 42.8, 44.2) * 1.75;
    revealLight.intensity = wo * 5 + seg(t, 44, 50) * 7;
    // letter rises and straightens
    const lr = seg(t, 43.4, 46.5);
    letter.position.y = lerp(0.88, 1.18, lr);
    letter.position.z = lerp(-3.12, -3.02, lr);
    letter.rotation.x = lerp(-0.7, -0.06, lr);
    letter.material.emissiveIntensity = 0.15 + lr * 0.3;
    const ls = lerp(0.55, 1.12, seg(t, 46, 52));
    letter.scale.set(ls, ls, 1);
    // man choreography
    let mx, mz, my = 0, face = Math.PI; // facing -z (away from camera)
    if (t < 8) { mx = -0.35; mz = -0.7; }                       // standing by bed
    else if (t < 35) { mx = 0.05; mz = -0.75; }                  // holding phone
    else if (t < 38.5) { const x = seg(t, 35, 38.5); mx = lerp(0.05, 1.15, x); mz = lerp(-0.75, -2.5, x); my = Math.abs(Math.sin(t * 5.6)) * 0.035; }
    else if (t < 42.5) { const x = seg(t, 38.5, 40); mx = lerp(1.15, -0.15, x); mz = lerp(-2.5, -2.15, x); }
    else { mx = -0.85; mz = -2.05; }
    man.position.set(mx, my, mz);
    man.rotation.y = face + (t > 38.5 && t < 40 ? Math.sin(seg(t, 38.5, 40) * Math.PI) * 0.5 : 0);
    blob.position.set(mx, 0.02, mz);
    // arms: holding phone up (8-35) with tremble after msg2; reaching wardrobe; holding letter
    const hold = seg(t, 7.5, 8.5) * (1 - seg(t, 34.5, 35.5));
    const reach = seg(t, 39.6, 40.4) * (1 - seg(t, 42, 42.8));
    const letterHold = seg(t, 43.5, 44.5);
    const tremble = (t > 20.5 && t < 35) ? Math.sin(t * 31) * 0.02 : 0;
    armR.g.rotation.x = -hold * 0.85 - reach * 1.15 - letterHold * 0.95 + tremble;
    armR.fore.rotation.x = -hold * 0.55 - letterHold * 0.35 + tremble * 1.6;
    armL.g.rotation.x = -hold * 0.8 - reach * 1.05 - letterHold * 0.9 - tremble;
    armL.fore.rotation.x = -hold * 0.6 - letterHold * 0.4;
    const walkSwing = (t > 35 && t < 38.5) ? Math.sin(t * 5.6) * 0.4 : 0;
    legL.rotation.x = walkSwing; legR.rotation.x = -walkSwing;
    head.rotation.x = hold * 0.32 + letterHold * 0.22; // bowed head
    man.visible = true;
    blob.visible = man.visible;
    renderer.render(scene, camera);
  };
  return {update};
}
