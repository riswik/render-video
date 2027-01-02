import React, {useEffect, useRef} from "react";
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode} from "postprocessing";

let seed = 1234567;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + rnd() * (b - a);

function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
  return t;
}
// andesite block wall: offset courses, speckle, moss, cracks, wear streaks
const stoneTex = (rx, ry, base = "#8d8272") => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 64;
    for (let x = -1; x < 5; x++) {
      const bx = x * 128 + off, by = r * rh;
      const v = rr(-16, 16);
      g.fillStyle = `rgb(${169 + v},${161 + v},${146 + v})`;
      g.fillRect(bx + 3, by + 3, 122, rh - 6);
      const gr = g.createLinearGradient(bx, by, bx, by + rh);
      gr.addColorStop(0, "rgba(255,240,210,.20)"); gr.addColorStop(1, "rgba(30,25,18,.28)");
      g.fillStyle = gr; g.fillRect(bx + 3, by + 3, 122, rh - 6);
    }
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rnd() > .5 ? "rgba(255,246,225,.16)" : "rgba(25,20,15,.20)";
    g.fillRect(rnd() * w, rnd() * h, rr(1, 3), rr(1, 3));
  }
  for (let i = 0; i < 46; i++) { // moss
    const x = rnd() * w, y = h * .45 + rnd() * h * .55, rad = rr(8, 42);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(74,110,52,.55)"); gr.addColorStop(1, "rgba(74,110,52,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(35,30,24,.5)"; g.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) { let x = rnd() * w, y = rnd() * h * .6; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += rr(-14, 14); y += rr(8, 26); g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "rgba(28,24,18,.85)";
  for (let r = 0; r <= rows; r++) g.fillRect(0, r * rh - 2, w, 4);
}, rx, ry);
// relief panel: carved figures, arches, trees, ships in stone tones
const reliefTex = (rx) => canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = "#98907e"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() > .5 ? "rgba(255,240,210,.12)" : "rgba(20,16,12,.18)"; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  const panels = 6, pw = w / panels;
  for (let p = 0; p < panels; p++) {
    const x = p * pw;
    g.strokeStyle = "rgba(38,32,24,.9)"; g.lineWidth = 7; g.strokeRect(x + 8, 10, pw - 16, h - 20);
    g.strokeStyle = "rgba(235,220,190,.35)"; g.lineWidth = 2; g.strokeRect(x + 14, 16, pw - 28, h - 32);
    // arch
    g.strokeStyle = "rgba(45,38,28,.85)"; g.lineWidth = 6;
    g.beginPath(); g.arc(x + pw / 2, 92, 52, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(x + pw / 2 - 52, 92); g.lineTo(x + pw / 2 - 52, h - 26);
    g.moveTo(x + pw / 2 + 52, 92); g.lineTo(x + pw / 2 + 52, h - 26); g.stroke();
    // figures: seated + standing silhouettes with highlight offset (carved look)
    const fig = (fx, fy, s, seated) => {
      for (const [dx, col] of [[3, "rgba(240,225,195,.45)"], [0, "rgba(52,44,34,.92)"]]) {
        g.fillStyle = col;
        g.beginPath(); g.arc(fx + dx, fy - 34 * s, 13 * s, 0, 7); g.fill(); // head
        g.beginPath(); g.arc(fx + dx, fy - 48 * s, 7 * s, 0, 7); g.fill(); // ushnisha
        if (seated) { g.beginPath(); g.ellipse(fx + dx, fy + 16 * s, 30 * s, 17 * s, 0, 0, 7); g.fill();
          g.beginPath(); g.ellipse(fx + dx, fy - 8 * s, 17 * s, 24 * s, 0, 0, 7); g.fill(); }
        else { g.beginPath(); g.ellipse(fx + dx, fy + 8 * s, 15 * s, 34 * s, 0, 0, 7); g.fill();
          g.fillRect(fx + dx - 22 * s, fy - 6 * s, 7 * s, 34 * s); g.fillRect(fx + dx + 15 * s, fy - 6 * s, 7 * s, 34 * s); }
      }
    };
    fig(x + pw / 2, 128, 1.05, true);
    fig(x + 34, 140, .72, false); fig(x + pw - 34, 140, .72, false);
    // tree / lotus dots
    g.strokeStyle = "rgba(52,44,34,.8)"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + pw / 2, 40); g.quadraticCurveTo(x + pw / 2 - 34, 26, x + pw / 2 - 44, 44);
    g.moveTo(x + pw / 2, 40); g.quadraticCurveTo(x + pw / 2 + 34, 26, x + pw / 2 + 44, 44); g.stroke();
    for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(74,110,52,.35)"; g.beginPath();
      g.arc(x + rnd() * pw, h - rnd() * 60, rr(3, 10), 0, 7); g.fill(); }
  }
}, rx, 1);
const groundTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#5d8a42"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = rr(10, 60);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() > .5 ? "rgba(122,168,76,.5)" : "rgba(52,92,40,.5)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${90 + rnd() * 80},${140 + rnd() * 70},60,.5)`;
    g.fillRect(rnd() * w, rnd() * h, 2, rr(3, 7)); }
}, 14, 14);
const plazaTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#a3967f"; g.fillRect(0, 0, w, h);
  const n = 6, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = rr(-14, 14); g.fillStyle = `rgb(${163 + v},${150 + v},${127 + v})`;
    g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
  }
  for (let i = 0; i < 7000; i++) { g.fillStyle = rnd() > .5 ? "rgba(255,244,220,.14)" : "rgba(30,25,18,.16)";
    g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(80,115,55,.4)"; g.beginPath();
    g.arc(rnd() * w, rnd() * h, rr(4, 16), 0, 7); g.fill(); }
}, 8, 8);

const mat = (tex, rough = .95, color = 0xffffff) =>
  new THREE.MeshStandardMaterial({map: tex, bumpMap: tex, bumpScale: .6, roughness: rough, color});
const plain = (color, rough = .9) => new THREE.MeshStandardMaterial({color, roughness: rough});
function box(parent, w, h, d, x, y, z, m, ry = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; o.receiveShadow = true;
  parent.add(o); return o;
}
function person(parent, x, y, z, ry, shirt, pants, skin = 0xc98a5e, hat = null, pack = null) {
  const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(1.45);
  const legM = plain(pants), shirtM = plain(shirt), skinM = plain(skin, .65);
  const limbs = {legs: [], arms: []};
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .09, .44, 0); p.add(hip);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.055, .07, .42, 8), legM);
    leg.position.set(0, -.22, 0); leg.castShadow = true; hip.add(leg);
    const shoe = box(hip, .11, .06, .24, 0, -.41, .05, plain(0xf2f0ea));
    shoe.castShadow = true;
    limbs.legs.push(hip);
    const shoulder = new THREE.Group(); shoulder.position.set(s * .21, .86, 0); p.add(shoulder);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .4, 8), skinM);
    arm.position.set(s * .055, -.2, 0); arm.rotation.z = s * .24;
    arm.castShadow = true; shoulder.add(arm);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.065, .06, .16, 8), shirtM);
    sleeve.position.set(s * .018, -.05, 0); sleeve.rotation.z = s * .24; shoulder.add(sleeve);
    limbs.arms.push(shoulder);
  }
  p.userData.limbs = limbs;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(.15, .18, .46, 12), shirtM);
  torso.position.y = .66; torso.castShadow = true; p.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.145, 20, 16), skinM);
  head.position.y = 1.06; head.scale.y = 1.12; head.castShadow = true; p.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * .55), plain(0x241a12, .8));
  hair.position.set(0, 1.09, -.015); p.add(hair);
  if (hat) { const brim = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .03, 20), plain(hat));
    brim.position.y = 1.16; p.add(brim);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .12, 16), plain(hat));
    top.position.y = 1.22; p.add(top); }
  if (pack) box(p, .26, .36, .14, 0, .7, -.2, plain(pack));
  parent.add(p); return p;
}
function palm(parent, x, z, s = 1, lean = .12) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s);
  const trunkM = plain(0x6a5138);
  let px = 0, py = 0;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(.13 - i * .012, .15 - i * .012, .85, 8), trunkM);
    px += lean * i * .16; seg.position.set(px, py + .42, 0); seg.rotation.z = -lean * .7;
    seg.castShadow = true; p.add(seg); py += .8;
  }
  const leafM = new THREE.MeshStandardMaterial({color: 0x3e7d34, roughness: .9, side: THREE.DoubleSide});
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(.17, 2.3, 5), leafM);
    frond.scale.z = .16;
    frond.position.set(px + Math.cos(a) * .95, py + .42, Math.sin(a) * .95);
    frond.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
    frond.castShadow = true; p.add(frond);
  }
  for (let i = 0; i < 5; i++) { const nut = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), plain(0x7a5c2e));
    nut.position.set(px + rr(-.18, .18), py - .05, rr(-.18, .18)); p.add(nut); }
  parent.add(p); return p;
}
function broadTree(parent, x, z, s = 1) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .26, 1.9, 9), plain(0x5d4630));
  trunk.position.y = .95; trunk.castShadow = true; p.add(trunk);
  for (let i = 0; i < 4; i++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(.05, .09, 1.1, 7), plain(0x5d4630));
    const a = i * 1.7; br.position.set(Math.cos(a) * .4, 2.1, Math.sin(a) * .4);
    br.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); p.add(br); }
  const cols = [0x477f3e, 0x558c42, 0x3c7034, 0x649a48];
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(.55, 1.0), 1),
      new THREE.MeshStandardMaterial({color: cols[i % 4], roughness: .95, flatShading: true}));
    c.position.set(rr(-.95, .95), 2.75 + rr(-.35, .55), rr(-.95, .95));
    c.castShadow = c.receiveShadow = true; p.add(c);
  }
  parent.add(p); return p;
}

function buildScene(frame) {
  seed = 987654;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xeed9b8, 130, 280);
  // sky dome gradient sunrise
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 18), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; void main(){
      float h = normalize(vP).y;
      vec3 top=vec3(.16,.42,.82), mid=vec3(.55,.75,.95), hor=vec3(.98,.76,.54), low=vec3(.95,.58,.34);
      vec3 c = h>0.06 ? mix(mid,top,smoothstep(.06,.38,h)) : mix(hor,mid,smoothstep(-.02,.06,h));
      c = mix(low,c,smoothstep(-.25,.0,h));
      vec3 sd = normalize(vec3(.62,.20,-.76));
      float s = max(dot(normalize(vP),sd),0.0);
      c += vec3(1.0,.62,.30)*pow(s,18.0)*.55 + vec3(1.0,.8,.5)*pow(s,180.0)*1.6;
      gl_FragColor=vec4(c,1.0); }`,
  }));
  scene.add(sky);
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40),
    new THREE.MeshBasicMaterial({color: new THREE.Color(3.2, 2.0, 1.0), fog: false}));
  sunDisc.position.set(52, 17, -64); sunDisc.lookAt(0, 4, 30); scene.add(sunDisc);

  const sun = new THREE.DirectionalLight(0xffb877, 3.6);
  sun.position.set(30, 24, 20); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {left: -24, right: 24, top: 24, bottom: -24, near: 2, far: 95});
  sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.06;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xbdd8f2, 0x7a8a5e, 0.85));
  const fill = new THREE.DirectionalLight(0xffe2bc, 0.75); fill.position.set(-16, 12, 26); scene.add(fill);

  // mountains: displaced cones, layered haze colors
  const mountain = (x, z, r, h, col, snow) => {
    const geo = new THREE.ConeGeometry(r, h, 48, 7);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const n = Math.sin(Math.atan2(vz, vx) * 7 + vy * .8) * .5 + Math.sin(Math.atan2(vz, vx) * 13) * .25;
      const k = 1 + n * .09 * (1 - (vy + h / 2) / h);
      pos.setX(i, vx * k); pos.setZ(i, vz * k);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color: col, roughness: 1, flatShading: true}));
    m.position.set(x, h / 2 - .4, z); scene.add(m);
    if (snow) { const cap = new THREE.Mesh(new THREE.ConeGeometry(r * .22, h * .2, 32),
      plain(0x9aa0a4)); cap.position.set(x, h - h * .1 - .4, z); scene.add(cap);
      for (let i = 0; i < 6; i++) { const puff = new THREE.Mesh(new THREE.SphereGeometry(rr(1.2, 2.4), 14, 10),
        new THREE.MeshStandardMaterial({color: 0xffffff, transparent: true, opacity: .5, roughness: 1}));
        puff.position.set(x + rr(-1, 3.5), h + rr(.2, 1.6), z + rr(-1, 1)); puff.scale.y = .55; scene.add(puff); } }
  };
  mountain(-42, -104, 32, 17, 0x5d7f78, true);   // Merapi
  mountain(38, -110, 38, 13, 0x6d8f7c, false);
  mountain(-4, -118, 48, 10, 0x7d9d88, false);
  mountain(62, -66, 24, 10, 0x74947c, false);
  mountain(-66, -60, 26, 9, 0x74947c, false);
  // clouds
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const cl = new THREE.Group();
    const cm = new THREE.MeshStandardMaterial({color: 0xfff2e2, transparent: true, opacity: .55, roughness: 1});
    for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(rr(1.4, 2.8), 14, 10), cm);
      s.position.set(j * rr(1.4, 2.2) - 4, rr(-.4, .5), rr(-.6, .6)); s.scale.y = .42; cl.add(s); }
    cl.position.set(rr(-70, 70), rr(24, 40), rr(-95, -55)); scene.add(cl);
    clouds.push({g: cl, x: cl.position.x, speed: .28 + (i % 4) * .09});
  }
  // birds
  const birds = [];
  const birdM = plain(0x2c3440);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Group(); const bx = -27 + i * 5.5, by = 17.2 + Math.sin(i) * 1.1; b.scale.setScalar(1);
    const wings = [];
    for (const s of [-1, 1]) { const wing = box(b, 1.15, .05, .3, s * .55, .12, 0, birdM);
      wing.rotation.z = s * .5; wing.castShadow = false; wings.push({wing, s}); }
    b.position.set(bx, by, -38 - i * 2); scene.add(b);
    birds.push({g: b, x: bx, y: by, wings, i});
  }

  // ground + plaza + path
  const ground = new THREE.Mesh(new THREE.CircleGeometry(85, 48), mat(groundTex(), 1));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.06; ground.receiveShadow = true; scene.add(ground);
  const plaza = box(scene, 34, .14, 34, 0, .01, 1, mat(plazaTex(), .98));
  plaza.castShadow = false;
  box(scene, 4.4, .12, 26, 0, .03, 27, mat(plazaTex(), .98)).castShadow = false;
  // lawn border hedges + flower beds
  const hedgeM = new THREE.MeshStandardMaterial({color: 0x3f7034, roughness: 1, flatShading: true});
  for (const [x, z, w, d] of [[ -14.5, -12, 9, 1.1], [14.5, -12, 9, 1.1], [-14.5, -12, 9, 1.1], [14.5, -12, 9, 1.1],
      [-16.5, 1, 1.1, 24], [16.5, 1, 1.1, 24]]) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(w, .85, d), hedgeM);
    hedge.position.set(x, .45, z);
    hedge.castShadow = hedge.receiveShadow = true; scene.add(hedge);
  }
  const flowerCols = [0xe84a6a, 0xf5c518, 0xffffff, 0xb45ae0, 0xff7a3a];
  for (let i = 0; i < 70; i++) {
    const side = rnd() > .5 ? -1 : 1;
    const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), plain(flowerCols[i % 5], .7));
    f.position.set(side * rr(11.5, 15.8), .22, rr(12.9, 14.6)); scene.add(f);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .24, 5), plain(0x3f7034));
    st.position.set(f.position.x, .1, f.position.z); scene.add(st);
  }
  // stone lanterns along path
  const lanternStone = mat(stoneTex(1, 1, "#8d8272"));
  for (const [x, z] of [[-3.4, 16], [3.4, 16], [-3.4, 22], [3.4, 22]]) {
    box(scene, .42, .18, .42, x, .09, z, lanternStone);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .75, 10), lanternStone);
    post.position.set(x, .55, z); post.castShadow = true; scene.add(post);
    box(scene, .4, .34, .4, x, 1.08, z, lanternStone);
    const glow = box(scene, .26, .2, .26, x, 1.08, z,
      new THREE.MeshStandardMaterial({color: 0xffd9a0, emissive: 0xffa845, emissiveIntensity: 1.6}));
    glow.castShadow = false;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(.42, .3, 4), lanternStone);
    roof.position.set(x, 1.42, z); roof.rotation.y = Math.PI / 4; roof.castShadow = true; scene.add(roof);
  }

  // ===== TEMPLE =====
  const temple = new THREE.Group(); scene.add(temple);
  const wallM = mat(stoneTex(5, 1.1, "#9b9484"));
  const wallM2 = mat(stoneTex(4, 1.1, "#a29a89"));
  const floorM = mat(stoneTex(6, 6, "#9a8f7c"));
  const trimM = mat(stoneTex(6, .5, "#6f6455"));
  const reliefM = mat(reliefTex(2.2), .98);
  const reliefM2 = mat(reliefTex(1.8), .98);
  const sizes = [24, 21.6, 19.2, 16.9, 14.7, 12.6];
  const th = .92;
  sizes.forEach((s, i) => {
    const y0 = i * th;
    box(temple, s, th, s, 0, y0 + th / 2, 0, i % 2 ? wallM2 : wallM);                 // body
    box(temple, s + .55, .2, s + .55, 0, y0 + th - .1, 0, trimM);                     // cornice
    box(temple, s - .4, .07, s - .4, 0, y0 + th + .035, 0, floorM).castShadow = false; // floor
    // balustrade with relief on outer face (front split for stairs)
    const bw = s - 1.1, by = y0 + th + .42, off = bw / 2;
    const rm = i % 2 ? reliefM2 : reliefM;
    box(temple, bw, .84, .42, 0, by, -off, rm);
    box(temple, .42, .84, bw, -off, by, 0, rm);
    box(temple, .42, .84, bw, off, by, 0, rm);
    const seg = (bw - 3.4) / 2;
    box(temple, seg, .84, .42, -(1.7 + seg / 2), by, off, rm);
    box(temple, seg, .84, .42, 1.7 + seg / 2, by, off, rm);
    // balustrade cap
    box(temple, bw + .3, .14, .62, 0, by + .49, -off, trimM);
    box(temple, .62, .14, bw + .3, -off, by + .49, 0, trimM);
    box(temple, .62, .14, bw + .3, off, by + .49, 0, trimM);
    box(temple, seg + .2, .14, .62, -(1.7 + seg / 2), by + .49, off, trimM);
    box(temple, seg + .2, .14, .62, 1.7 + seg / 2, by + .49, off, trimM);
    // corner mini-stupa ornaments on balustrade corners
    for (const [cx, cz] of [[-off, -off], [off, -off], [-off, off], [off, off]]) {
      const orn = new THREE.Mesh(new THREE.ConeGeometry(.3, .62, 10), trimM);
      orn.position.set(cx, by + .85, cz); orn.castShadow = true; temple.add(orn);
      box(temple, .44, .16, .44, cx, by + .6, cz, trimM);
    }
    // moss patches on cornice edges
    for (let k = 0; k < 4; k++) {
      const side = Math.floor(rnd() * 4), t = rr(-s / 2 + 1, s / 2 - 1);
      const mp = box(temple, rr(.5, 1.1), .05, .28, 0, y0 + th + .03, 0,
        new THREE.MeshStandardMaterial({color: 0x4c6e38, roughness: 1}));
      if (side === 0) mp.position.set(t, y0 + th + .03, s / 2 + .1);
      if (side === 1) mp.position.set(t, y0 + th + .03, -s / 2 - .1);
      if (side === 2) { mp.position.set(s / 2 + .1, y0 + th + .03, t); mp.rotation.y = Math.PI / 2; }
      if (side === 3) { mp.position.set(-s / 2 - .1, y0 + th + .03, t); mp.rotation.y = Math.PI / 2; }
      mp.castShadow = false;
    }
  });
  const topY = sizes.length * th; // 5.52
  // grand staircase front (+z), stepped rails + kala arch gate at top
  const stairM = mat(stoneTex(2, .6, "#968a76"));
  const steps = 22;
  for (let i = 0; i < steps; i++) {
    const y = (i + 1) * (topY / steps), z = 15.6 - i * .42;
    box(temple, 3.4, y, .46, 0, y / 2, z, stairM);
    for (const s of [-1, 1]) box(temple, .5, y + .55, .46, s * 1.95, (y + .55) / 2, z, trimM);
  }
  // kala-makara arch: stepped frame + face disc + fangs at stair top
  const archZ = 15.6 - steps * .42 - .3;
  for (const s of [-1, 1]) {
    box(temple, .62, 2.5, .62, s * 2.05, topY + 1.25, archZ, wallM2);
    box(temple, .8, .3, .8, s * 2.05, topY + .15, archZ, trimM);
    const fang = new THREE.Mesh(new THREE.ConeGeometry(.14, .55, 8), trimM);
    fang.position.set(s * 1.72, topY + 2.28, archZ + .2); fang.rotation.x = Math.PI; temple.add(fang);
  }
  box(temple, 4.9, .55, .7, 0, topY + 2.72, archZ, wallM2);
  box(temple, 3.9, .45, .6, 0, topY + 3.2, archZ, trimM);
  const kala = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .3, 24), reliefM);
  kala.rotation.x = Math.PI / 2; kala.position.set(0, topY + 2.72, archZ + .42);
  kala.castShadow = true; temple.add(kala);
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(.11, 12, 10), plain(0x3a3226));
    eye.position.set(s * .3, topY + 2.86, archZ + .58); temple.add(eye); }

  // circular terraces + 72 perforated stupas (instanced)
  const circ = [{r: 5.55, n: 32}, {r: 4.62, n: 24}, {r: 3.7, n: 16}];
  const bellPts = [[.001, 0], [.34, 0], [.37, .1], [.335, .3], [.27, .52], [.185, .72], [.09, .87], [.001, .94]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const bellGeo = new THREE.LatheGeometry(bellPts, 26);
  const bellTex = stoneTex(2, 1, "#9b9484");
  const bellM = mat(bellTex);
  // Real perforations for the 72 small stupas: alphaMap in LatheGeometry UV
  // space (u = around, v = profile point index / (points-1), NOT arc length).
  // White = solid stone, black diamonds = alphaTest cut-outs. The stone map
  // keeps its own repeat (2,1); the alphaMap texture repeats (1,1) so the
  // diamond rows do not multiply.
  const profY = bellPts.map((pt) => pt.y), profR = bellPts.map((pt) => pt.x);
  const interp = (arr, y) => {
    for (let i = 1; i < profY.length; i++) if (y <= profY[i]) {
      const u = (y - profY[i - 1]) / Math.max(1e-6, profY[i] - profY[i - 1]);
      return arr[i - 1] + (arr[i] - arr[i - 1]) * u;
    }
    return arr[arr.length - 1];
  };
  const vOfY = (y) => interp(profY.map((_, i) => i / (profY.length - 1)), y);
  const holeRows = [ // [centerY, count, width, height, uOffset]
    [.27, 6, .24, .22, .5], [.52, 5, .21, .20, .25], [.72, 4, .16, .16, 0]];
  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = alphaCanvas.height = 1024;
  {
    const g = alphaCanvas.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = "#000";
    for (const [cy, cnt, w, h, off] of holeRows) {
      const halfW = (w / (2 * Math.PI * interp(profR, cy))) * 1024 / 2;
      const halfH = (vOfY(cy + h / 2) - vOfY(cy - h / 2)) * 1024 / 2;
      const py = (1 - vOfY(cy)) * 1024; // CanvasTexture flipY: v=1 is canvas top
      for (let k = 0; k < cnt; k++) {
        const px = ((k + off) / cnt) * 1024;
        for (const cx of [px - 1024, px, px + 1024]) { // wrap seam
          g.beginPath();
          g.moveTo(cx, py - halfH); g.lineTo(cx + halfW, py);
          g.lineTo(cx, py + halfH); g.lineTo(cx - halfW, py);
          g.closePath(); g.fill();
        }
      }
    }
  }
  const bellAlpha = new THREE.CanvasTexture(alphaCanvas);
  bellAlpha.wrapS = bellAlpha.wrapT = THREE.RepeatWrapping;
  bellAlpha.repeat.set(1, 1);
  bellAlpha.colorSpace = THREE.NoColorSpace;
  bellAlpha.anisotropy = 8;
  const smallBellM = new THREE.MeshStandardMaterial({
    map: bellTex, bumpMap: bellTex, bumpScale: .6, roughness: .95,
    alphaMap: bellAlpha, alphaTest: .45, side: THREE.DoubleSide});
  const totalStupa = 72;
  const bells = new THREE.InstancedMesh(bellGeo, smallBellM, totalStupa);
  bells.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking, alphaMap: bellAlpha, alphaTest: .45});
  const bases = new THREE.InstancedMesh(new THREE.BoxGeometry(.72, .16, .72), trimM, totalStupa);
  const spires = new THREE.InstancedMesh(new THREE.ConeGeometry(.1, .52, 12), trimM, totalStupa);
  const rings = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .17, .12, 14), trimM, totalStupa);
  // Seated Buddha figure per stupa, instanced part by part (unit sphere
  // scaled per part): crossed-leg lap, torso, head, ushnisha, hands in lap.
  // Lighter warm stone + slight emissive so it reads inside the dark bell.
  const buddhaM = new THREE.MeshStandardMaterial({color: 0xc7b294, roughness: .85,
    emissive: 0x8a5a20, emissiveIntensity: .22});
  const buddhaGeo = new THREE.SphereGeometry(1, 20, 14);
  const buddhaParts = [ // [rx, ry, rz, centerY above bell base, forward offset]
    [.21, .09, .17, .09, 0],   // lap / crossed legs
    [.135, .19, .11, .31, 0],     // torso
    [.095, .105, .09, .54, 0],    // head (aligns with middle hole row)
    [.05, .055, .05, .66, -.01],  // ushnisha
    [.065, .04, .055, .19, .10],   // hands resting in lap
  ].map(([rx, ry, rz, cy, fwd]) => ({rx, ry, rz, cy, fwd,
    mesh: new THREE.InstancedMesh(buddhaGeo, buddhaM, totalStupa)}));
  const dummy = new THREE.Object3D(); let si = 0, hi = 0;
  circ.forEach((c, ci) => {
    const y0 = topY + ci * .78;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(c.r + .55, c.r + .75, .78, 64), wallM);
    disc.position.y = y0 + .39; disc.castShadow = disc.receiveShadow = true; temple.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(c.r + .58, .09, 10, 72), trimM);
    rim.rotation.x = Math.PI / 2; rim.position.y = y0 + .78; rim.castShadow = true; temple.add(rim);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(c.r + .55, 64), floorM);
    floor.rotation.x = -Math.PI / 2; floor.position.y = y0 + .785; floor.receiveShadow = true; temple.add(floor);
    for (let i = 0; i < c.n; i++) {
      const a = (i / c.n) * Math.PI * 2 + ci * .13;
      const x = Math.cos(a) * c.r, z = Math.sin(a) * c.r, y = y0 + .78;
      dummy.rotation.set(0, -a, 0); dummy.scale.setScalar(1);
      dummy.position.set(x, y + .08, z); dummy.updateMatrix(); bases.setMatrixAt(si, dummy.matrix);
      dummy.position.set(x, y + .16, z); dummy.updateMatrix(); bells.setMatrixAt(si, dummy.matrix);
      dummy.position.set(x, y + 1.16, z); dummy.updateMatrix(); rings.setMatrixAt(si, dummy.matrix);
      dummy.position.set(x, y + 1.45, z); dummy.updateMatrix(); spires.setMatrixAt(si, dummy.matrix);
      // Buddha faces radially outward; parts stay well inside the bell
      // (lap half-width .21 vs bell base radius .37, head top ~.70 vs .94).
      for (const part of buddhaParts) {
        dummy.rotation.set(0, Math.PI / 2 - a, 0);
        dummy.scale.set(part.rx, part.ry, part.rz);
        dummy.position.set(x + Math.cos(a) * part.fwd, y + .16 + part.cy,
          z + Math.sin(a) * part.fwd);
        dummy.updateMatrix(); part.mesh.setMatrixAt(si, dummy.matrix);
      }
      dummy.scale.setScalar(1);
      si++;
    }
  });
  for (const im of [bells, bases, spires, rings]) { im.castShadow = im.receiveShadow = true; temple.add(im); }
  for (const part of buddhaParts) {
    part.mesh.castShadow = false; part.mesh.receiveShadow = false; temple.add(part.mesh);
  }
  // main stupa
  const mainY = topY + 3 * .78;
  const mainPts = [[.001, 0], [1.95, 0], [2.05, .3], [1.9, .85], [1.58, 1.5], [1.12, 2.05], [.6, 2.45], [.001, 2.68]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const mainBell = new THREE.Mesh(new THREE.LatheGeometry(mainPts, 56), bellM);
  mainBell.position.y = mainY; mainBell.castShadow = mainBell.receiveShadow = true; temple.add(mainBell);
  const mainBase = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.4, .4, 56), wallM2);
  mainBase.position.y = mainY + .2; mainBase.castShadow = mainBase.receiveShadow = true; temple.add(mainBase);
  [[1.92, .62], [1.68, 1.18], [1.32, 1.72], [.88, 2.18]].forEach(([r, y]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .07, 10, 64), trimM);
    ring.rotation.x = Math.PI / 2; ring.position.y = mainY + y; ring.castShadow = true; temple.add(ring);
  });
  let ry = mainY + 2.62;
  [.52, .42, .33, .25].forEach((r) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r + .06, .24, 28), trimM);
    ring.position.y = ry + .12; ring.castShadow = true; temple.add(ring); ry += .26;
  });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(.24, 1.5, 20), trimM);
  spire.position.y = ry + .75; spire.castShadow = true; temple.add(spire);

  temple.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  for (const part of buddhaParts) part.mesh.castShadow = false;
  // people with real walking paths; every route stays on its own surface/lane
  const stairY = (z) => {
    const i = Math.max(0, Math.min(steps - 1, Math.floor((15.6 - z) / .42)));
    return (i + 1) * (topY / steps) + .015;
  };
  const walkers = [];
  const addWalker = (p, path, phase = 0) => walkers.push({p, path, phase});
  const line = (x0, y0, z0, x1, y1, z1, ry, amp = 1, lean = 0) => (t) => {
    const ph = (t / 13) % 2, u = ph < 1 ? ph : 2 - ph;
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
    return {x, y, z, ry: ry + (ph >= 1 ? Math.PI : 0), amp, lean,
      dist: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * (t / 13)};
  };
  const stairs = (x, z0, z1) => (t) => {
    const ph = (t / 15) % 2, u = ph < 1 ? ph : 2 - ph;
    const z = z0 + (z1 - z0) * u;
    return {x, y: stairY(z), z, ry: Math.PI + (ph >= 1 ? Math.PI : 0), amp: .82,
      lean: ph >= 1 ? -.04 : .1,
      dist: Math.hypot(z1 - z0, stairY(z1) - stairY(z0)) * (t / 15)};
  };
  addWalker(person(scene, 1.35, .08, 23.2, Math.PI, 0xd84a3a, 0x333a44, 0xc98a5e, 0xf5c518, 0x2a7ac0),
    line(1.35, .08, 23.2, 1.35, .08, 18.35, Math.PI), .4);
  addWalker(person(scene, -1.5, .08, 17.8, 0, 0x2aa06a, 0x4a3a5e, 0xa8703e, null, 0xd84a3a),
    line(-1.5, .08, 17.8, -1.5, .08, 22.1, 0), 2.1);
  addWalker(person(scene, 7.9, .08, 20.2, Math.PI, 0xf2f2f2, 0x2a4a7a, 0xd89a68, 0xe84a6a),
    line(7.9, .08, 20.2, 7.9, .08, 14.85, Math.PI), 1.2);
  addWalker(person(scene, -7.6, .08, 19.8, Math.PI, 0x2a7ac0, 0x333a44, 0xc98a5e, null, 0xf5c518),
    line(-7.6, .08, 19.8, -7.6, .08, 14.9, Math.PI), 3.4);
  addWalker(person(scene, -5.1, .08, 13.9, 0, 0xe84a6a, 0x2a4a7a, 0xd89a68, 0xffffff, 0x2aa06a),
    line(-5.1, .08, 13.9, -5.1, .08, 18.7, 0), .9);
  addWalker(person(scene, 5.15, .08, 13.75, 0, 0x18a0a8, 0x333a44, 0xc98a5e, 0xf5c518),
    line(5.15, .08, 13.75, 5.15, .08, 18.35, 0), 2.8);
  addWalker(person(temple, .75, stairY(14.9), 14.9, Math.PI, 0xffffff, 0x7a3a2a, 0xc98a5e, 0xffffff),
    stairs(.75, 14.9, 10.35), .2);
  addWalker(person(temple, -.8, stairY(11.8), 11.8, Math.PI, 0xf5a623, 0x333a44, 0xa8703e, null, 0x2aa06a),
    stairs(-.8, 11.8, 7.45), 1.7);
  addWalker(person(temple, -5.05, topY + .07, 4.2, .785, 0xb45ae0, 0x333a44, 0xd89a68, 0xffffff, 0xd84a3a),
    line(-5.05, topY + .07, 4.2, -4.2, topY + .07, 5.05, .785, .72), 2.4);
  addWalker(person(scene, -10.8, .08, 15.4, 0, 0x18a0a8, 0x4a3a2a, 0xc98a5e),
    line(-10.8, .08, 15.4, -10.8, .08, 20.1, 0), 4.1);
  addWalker(person(temple, 4.2, topY + .07, 5.05, 2.356, 0xe84a6a, 0x333a44, 0xd89a68, 0xf5c518),
    line(4.2, topY + .07, 5.05, 5.05, topY + .07, 4.2, 2.356, .72), .6);
  // trees rich environment
  const palms = [
    palm(scene, -17.5, 11, 1.15, .14), palm(scene, 19.5, 9, 1.05, -.1),
    palm(scene, -17, -4, 1.35, .1), palm(scene, 17.2, -3, 1.3, -.14),
    palm(scene, -19, 22, 1.05, .16), palm(scene, 19.5, 23, 1.1, -.12)];
  broadTree(scene, -18.5, 6, 1.5); broadTree(scene, 18.8, 7, 1.4);
  broadTree(scene, -15, -13, 1.6); broadTree(scene, 15.5, -14, 1.5);
  broadTree(scene, -24, 16, 1.3); broadTree(scene, 24.5, 17, 1.35);
  broadTree(scene, -9, -19, 1.45); broadTree(scene, 10, -20, 1.4);
  for (let i = 0; i < 26; i++) { // shrubs
    const a = rnd() * Math.PI * 2, rad = rr(19, 30);
    const sh = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(.5, 1.1), 1), hedgeM);
    sh.position.set(Math.cos(a) * rad, .45, Math.sin(a) * rad + 2);
    sh.scale.y = .7; sh.castShadow = sh.receiveShadow = true; scene.add(sh);
  }
  return {scene, walkers, clouds, birds, palms};
}

let cachedScene = null;
function getScene() {
  if (!cachedScene) cachedScene = buildScene();
  return cachedScene;
}
function applyMotion(world, t) {
  for (const {p, path, phase} of world.walkers) {
    const s = path(t);
    const swing = Math.sin(phase + s.dist * 5.4);
    p.position.set(s.x, s.y + Math.abs(Math.cos(phase + s.dist * 5.4)) * .028, s.z);
    p.rotation.set(s.lean || 0, s.ry, Math.sin(phase + s.dist * 5.4) * .018);
    const {legs, arms} = p.userData.limbs;
    legs[0].rotation.x = swing * .58 * s.amp;
    legs[1].rotation.x = -swing * .58 * s.amp;
    arms[0].rotation.x = -swing * .46 * s.amp;
    arms[1].rotation.x = swing * .46 * s.amp;
  }
  for (const c of world.clouds) c.g.position.x = -80 + ((c.x + 80 + t * c.speed) % 160);
  for (const b of world.birds) {
    b.g.position.x = -60 + ((b.x + 60 + t * 2.7) % 120);
    b.g.position.y = b.y + Math.sin(t * 1.7 + b.i * 1.3) * .38;
    for (const {wing, s} of b.wings)
      wing.rotation.z = s * (.48 + Math.sin(t * 7.2 + b.i) * .34);
  }
  world.palms.forEach((p, i) => { p.rotation.z = Math.sin(t * .9 + i * 1.7) * .008; });
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoother = (v) => { const u = clamp01(v); return u * u * u * (u * (u * 6 - 15) + 10); };
const mix = (a, b, u) => a + (b - a) * u;
export const DURS=[8.48,12.8,10.87,11.01,12.51,12.37,9.12,11.23];
const GAP=0.9; export const STARTS=[]; let _acc=0.6;
DURS.forEach(d=>{STARTS.push(_acc);_acc+=d+GAP;});
export const TOTAL3D=Math.ceil((_acc+1.2)*30);
const CHAPTERS=[
 {title:"Candi sebesar gunung, kok bisa?", cap:[["CANDI SEBESAR",0],["GUNUNG",1],["TANPA SEMEN!",0]]},
 {title:"Magelang, tahun 800-an", cap:[["ALAS 123 × 123",0],["METER",1]]},
 {title:"Dua juta balok andesit", cap:[["±2 JUTA BATU",1],["ANDESIT",0]]},
 {title:"Rahasia kunci ekor burung", cap:[["KUNCI",0],["EKOR BURUNG",1]]},
 {title:"Gempa: bergeser, mengunci lagi", cap:[["MAKIN BERAT,",0],["MAKIN RAPAT",1]]},
 {title:"Tur teras dan 72 stupa", cap:[["72 STUPA",1],["BERLUBANG",0]]},
 {title:"Stupa induk dan Merapi", cap:[["STUPA INDUK",0],["Ø 16 METER",1]]},
 {title:"Punchline buat rumah sekarang", cap:[["SALAHNYA DI",0],["CARA NGUNCINYA?",1]]},
];
// ang, dist, height, target xyz per chapter start->end
const SHOTS=[
 [[.62,56,16.5,0,4.3,1.5],[.40,48,14.2,0,4.9,1.5]],
 [[.85,60,19,0,4.0,1],[.55,52,16,0,4.6,1]],
 [[.30,40,9,0,3.2,4],[.12,32,7.5,0,3.6,5]],
 [[.55,30,8.5,-3,2.6,7],[.38,21,6.8,-4.5,2.4,8.5]],
 [[.45,46,14,0,4.6,1.5],[.25,42,13,0,4.8,1.5]],
 [[.42,44,13.5,0,5.2,2],[.34,10.5,8.7,3.85,6.85,3.95]],
 [[-.35,30,13,0,7.5,0],[-.55,21,11.5,0,8.6,0]],
 [[.35,44,14,0,5,1.5],[.58,57,17,0,4.4,1.5]],
];
function chapterAt(t){let ci=0;STARTS.forEach((st,i)=>{if(t>=st)ci=i;});return ci;}
function cameraAt(t) {
  const ci=chapterAt(t), local=t-STARTS[ci], dur=DURS[ci]+GAP;
  const u=smoother(local/dur);
  const [a,b]=SHOTS[ci];
  const v=a.map((x,i)=>mix(x,b[i],u));
  let shakeX=0,shakeY=0;
  if(ci===4){const lt=local-3.2; if(lt>0&&lt<3.4){const amp=Math.sin(lt/3.4*Math.PI)*.55;
    shakeX=Math.sin(lt*19)*amp; shakeY=Math.cos(lt*23)*amp*.6;}}
  const target=new THREE.Vector3(v[3],v[4],v[5]);
  return {pos:new THREE.Vector3(target.x+Math.sin(v[0])*v[1]+shakeX, v[2]+shakeY,
    target.z+Math.cos(v[0])*v[1]), target};
}
function projectAnchor(anchor, t) {
  const {pos, target} = cameraAt(t);
  const cam = new THREE.PerspectiveCamera(42, 720 / 1280, .1, 400);
  cam.position.copy(pos); cam.lookAt(target); cam.updateMatrixWorld();
  const v = new THREE.Vector3(...anchor).project(cam);
  return {x: (v.x + 1) / 2 * 720, y: (1 - v.y) / 2 * 1423, visible: v.z < 1};
}
function popScale(t, start) {
  const u = clamp01((t - start) / .45);
  const back = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
  return u === 0 ? 0 : Math.max(0, back);
}

const F = "'Noto Sans',Arial,sans-serif";
function Pill({anchor, dx, dy, text, color, t, start, fadeOutAt = 99}) {
  const a = projectAnchor(anchor, t);
  const scale = popScale(t, start);
  const opacity = scale === 0 ? 0 : 1 - smoother((t - fadeOutAt) / .7);
  if (!a.visible || opacity <= 0) return null;
  const x = Math.max(118, Math.min(602, a.x + dx));
  const y = Math.max(190, Math.min(1045, a.y + dy));
  const len = Math.hypot(x - a.x, y - a.y);
  const angle = Math.atan2(y - a.y, x - a.x) * 180 / Math.PI;
  return (<div style={{opacity}}>
    <div style={{position: "absolute", left: a.x, top: a.y, width: len,
      height: 3, background: "rgba(255,255,255,.92)", transform: `rotate(${angle}deg)`,
      transformOrigin: "0 50%", borderRadius: 3, boxShadow: "0 2px 6px rgba(0,0,0,.35)"}} />
    <div style={{position: "absolute", left: a.x - 6, top: a.y - 6, width: 12, height: 12,
      borderRadius: 99, background: "#fff", border: `3px solid ${color}`,
      boxShadow: "0 2px 8px rgba(0,0,0,.35)"}} />
    <div style={{position: "absolute", left: x, top: y,
      transform: `translate(-50%,-50%) scale(${scale})`,
      background: color, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 20,
      padding: "7px 15px", borderRadius: 999, boxShadow: "0 6px 16px rgba(20,30,40,.4)",
      whiteSpace: "nowrap", letterSpacing: .4, border: "2px solid rgba(255,255,255,.85)"}}>{text}</div>
  </div>);
}

const rendererCache = new WeakMap();
function getRenderer(canvas, scene) {
  let entry = rendererCache.get(canvas);
  if (!entry) {
    const renderer = new THREE.WebGLRenderer({antialias: false, canvas});
    renderer.setPixelRatio(1);
    renderer.setSize(720, 1280, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.PerspectiveCamera(42, 720 / 1280, .1, 400);
    const composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType});
    if (composer.setPixelRatio) composer.setPixelRatio(1);
    composer.setSize(720, 1280);
    composer.addPass(new RenderPass(scene, cam));
    composer.addPass(new EffectPass(cam,
      new BloomEffect({intensity: .55, luminanceThreshold: .82, luminanceSmoothing: .25, mipmapBlur: false}),
      new VignetteEffect({offset: .28, darkness: .52}),
      new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC})));
    entry = {renderer, cam, composer};
    rendererCache.set(canvas, entry);
  }
  return entry;
}

const PILLS=[
 [{anchor:[3.1,7.35,4.55],dx:118,dy:-72,text:"72 STUPA BERLUBANG",color:"#b45309",start:1.2},
  {anchor:[-10.6,.85,11.2],dx:-62,dy:62,text:"±2 JUTA BATU",color:"#be123c",start:2.6},
  {anchor:[10.8,1.05,10.8],dx:72,dy:38,text:"ALAS 123 × 123 M",color:"#1d4ed8",start:4.0}],
 [{anchor:[10.8,1.05,10.8],dx:60,dy:30,text:"ALAS 123 × 123 M",color:"#1d4ed8",start:1.0},
  {anchor:[-8.7,3.25,8.7],dx:-92,dy:-8,text:"TAHUN 800-AN",color:"#7c3aed",start:2.6},
  {anchor:[0,11.6,0],dx:120,dy:-40,text:"TINGGI 35 M",color:"#b45309",start:4.4}],
 [{anchor:[-8.7,3.25,8.7],dx:-80,dy:-30,text:"±2 JUTA BATU",color:"#be123c",start:1.0},
  {anchor:[8.7,2.3,8.7],dx:90,dy:20,text:"TANPA SEMEN",color:"#dc2626",start:2.8},
  {anchor:[0,1.2,12],dx:-150,dy:60,text:"TANPA PAKU BESI",color:"#166534",start:4.6}],
 [{anchor:[-5.5,2.6,9.5],dx:-70,dy:-90,text:"SALING MENGUNCI",color:"#b45309",start:2.2}],
 [{anchor:[0,5.6,6.3],dx:130,dy:-60,text:"LENTUR, BUKAN KAKU",color:"#166534",start:5.2},
  {anchor:[-8.7,3.25,8.7],dx:-92,dy:-8,text:"BERTAHAN 1.000 TAHUN",color:"#7c3aed",start:7.2}],
 [{anchor:[3.92,7.0,3.92],dx:30,dy:-205,text:"ADA BUDDHA DI DALAMNYA",color:"#7c2d12",start:4.2},
  {anchor:[-8.7,3.25,8.7],dx:-92,dy:-8,text:"6 TERAS PERSEGI",color:"#166534",start:1.2}],
 [{anchor:[0,10.4,0],dx:130,dy:-70,text:"Ø ±16 METER",color:"#b45309",start:1.4},
  {anchor:[-42,15,-104],dx:-60,dy:-50,text:"MERAPI",color:"#1d4ed8",start:3.4}],
 [{anchor:[3.1,7.35,4.55],dx:118,dy:-72,text:"72 STUPA BERLUBANG",color:"#b45309",start:1.4}],
];
function DovetailInset({local}) {
  const lock = 46 * (1 - smoother((local - 1.2) / 2.2));
  const op = smoother(local / .6) * (1 - smoother((local - 9.6) / .8));
  if (op <= 0) return null;
  return (<div style={{position:"absolute",left:34,top:196,width:318,background:"rgba(255,255,255,.96)",
    borderRadius:20,padding:"16px 18px 12px",fontFamily:F,opacity:op,
    transform:`translateY(${(1-smoother(local/.6))*-26}px)`,boxShadow:"0 14px 34px rgba(20,30,40,.35)"}}>
    <div style={{fontWeight:900,fontSize:21,color:"#1c2430",letterSpacing:.4}}>KUNCI EKOR BURUNG</div>
    <svg width="282" height="128" viewBox="0 0 282 128">
      <path d="M6 14 h86 l20 26 -20 26 H6Z" fill="#a89d89" stroke="#5b5244" strokeWidth="3"/>
      <g transform={`translate(${lock} 0)`}><path d="M118 14 h86 l-20 26 20 26 h-86 l20-26Z" fill="#8d8272" stroke="#5b5244" strokeWidth="3"/></g>
      <path d="M6 74 h86 l20 26 -20 26 H6Z" fill="#978b76" stroke="#5b5244" strokeWidth="3"/>
      <g transform={`translate(${lock} 0)`}><path d="M118 74 h86 l-20 26 20 26 h-86 l20-26Z" fill="#7a7060" stroke="#5b5244" strokeWidth="3"/></g>
      {lock < 4 && <text x="222" y="52" fontFamily={F} fontWeight="900" fontSize="26" fill="#16a34a">KLIK!</text>}
    </svg>
    <div style={{fontWeight:800,fontSize:17,color:"#dc2626"}}>tanpa semen, saling mengunci</div>
  </div>);
}
export function Borobudur3DFull() {
  const ref = useRef(null);
  const frame = useCurrentFrame();
  const t = frame / 30;
  const ci = chapterAt(t), local = t - STARTS[ci];
  useEffect(() => {
    const handle = delayRender("boro3dfull");
    try {
      const world = getScene();
      applyMotion(world, t);
      const {cam, composer} = getRenderer(ref.current, world.scene);
      const shot = cameraAt(t);
      cam.position.copy(shot.pos);
      cam.lookAt(shot.target);
      composer.render();
    } catch (e) { console.error(e); }
    continueRender(handle);
  }, [frame, t]);
  const night = ci === 7 ? smoother(local / 5) * .52 : 0;
  const capIn = smoother(local / .45);
  return (
    <AbsoluteFill style={{background: "#a8c8e8"}}>
      <canvas ref={ref} width={720} height={1280} style={{position: "absolute", left: 0, top: 0, width: 720, height: 1423}} />
      {night > 0 && <div style={{position:"absolute",inset:0,background:"#141236",opacity:night}} />}
      <div style={{position: "absolute", top: 0, left: 0, right: 0, background: "#141a22", padding: "24px 30px 18px", fontFamily: F}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
          <div style={{color: "#fff", fontWeight: 900, fontSize: 36, letterSpacing: .5}}>BOROBUDUR TANPA SEMEN</div>
          <div style={{background: "#f5c518", color: "#141a22", fontWeight: 900, fontSize: 21, padding: "5px 13px", borderRadius: 999}}>{ci+1}/8</div>
        </div>
        <div style={{color: "#f5c518", fontWeight: 800, fontSize: 23, marginTop: 5}}>Bab {ci+1} · {CHAPTERS[ci].title}</div>
        <div style={{height: 8, background: "#ffffff2e", borderRadius: 99, marginTop: 13}}>
          <div style={{width: `${(t/(TOTAL3D/30))*100}%`, height: 8, background: "#f5c518", borderRadius: 99}} />
        </div>
      </div>
      {PILLS[ci].map((p,i)=><Pill key={i} {...p} t={t} start={STARTS[ci]+p.start} fadeOutAt={STARTS[ci]+DURS[ci]+.4} />)}
      {ci === 3 && <DovetailInset local={local} />}
      <div style={{position: "absolute", left: 30, right: 30, bottom: 48, textAlign: "center", fontFamily: F,
        opacity: capIn, transform: `translateY(${(1-capIn)*16}px)`}}>
        <span style={{background: "rgba(10,14,20,.87)", color: "#fff", fontWeight: 900, fontSize: 38,
          padding: "12px 22px", borderRadius: 18, lineHeight: 1.28, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone"}}>
          {CHAPTERS[ci].cap.map(([txt,hl],i)=><span key={i} style={hl?{color:"#f5c518"}:{}}>{txt}{i<CHAPTERS[ci].cap.length-1?" ":""}</span>)}
        </span>
      </div>
      <Audio src={staticFile("audio/musik.mp3")} volume={0.09} />
      {STARTS.map((st,i)=><Sequence key={i} from={Math.round(st*30)} durationInFrames={Math.ceil(DURS[i]*30)+12}>
        <Audio src={staticFile(`audio/bab${i+1}.mp3`)} volume={1} /></Sequence>)}
    </AbsoluteFill>
  );
}
