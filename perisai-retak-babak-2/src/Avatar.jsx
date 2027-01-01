import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, continueRender, delayRender} from "remotion";
import * as THREE from "three";

const M = (color, rough = 0.8, extra = {}) =>
  new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});

function faceTexture(kind, eyeScale = 1, round = false) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d");
  if (round) {
    x.clearRect(0, 0, 256, 256);
    x.fillStyle = "#ffd9b3";
    x.beginPath(); x.ellipse(128, 128, 126, 124, 0, 0, 7); x.fill();
  } else { x.fillStyle = "#ffd9b3"; x.fillRect(0, 0, 256, 256); }
  x.fillStyle = "rgba(255,130,150,0.6)";
  x.beginPath(); x.ellipse(48, 170, 28, 15, 0, 0, 7); x.ellipse(208, 170, 28, 15, 0, 0, 7); x.fill();
  const eye = (cx) => {
    x.fillStyle = "#fff";
    x.beginPath(); x.ellipse(cx, 118, 25 * eyeScale, 32 * eyeScale, 0, 0, 7); x.fill();
    x.fillStyle = "#173a2e";
    x.beginPath(); x.ellipse(cx, 123, 14 * eyeScale, 21 * eyeScale, 0, 0, 7); x.fill();
    x.fillStyle = "#2ee6a8";
    x.beginPath(); x.ellipse(cx, 128, 8 * eyeScale, 13 * eyeScale, 0, 0, 7); x.fill();
    x.fillStyle = "#fff";
    x.beginPath(); x.arc(cx - 5, 110, 6, 0, 7); x.arc(cx + 6, 136, 3.5, 0, 7); x.fill();
  };
  eye(80); eye(176);
  x.strokeStyle = "#3a2418"; x.lineWidth = 9; x.lineCap = "round";
  if (kind === "brave") {
    x.beginPath(); x.moveTo(54, 82); x.lineTo(106, 97); x.moveTo(202, 82); x.lineTo(150, 97); x.stroke();
    x.beginPath(); x.moveTo(106, 192); x.lineTo(150, 192); x.stroke();
  } else if (kind === "laugh") {
    x.beginPath(); x.moveTo(54, 78); x.lineTo(104, 70); x.moveTo(202, 78); x.lineTo(152, 70); x.stroke();
    x.fillStyle = "#7a2d20";
    x.beginPath(); x.ellipse(128, 184, 36, 28, 0, 0, Math.PI); x.fill();
    x.fillStyle = "#fff"; x.fillRect(98, 178, 60, 11);
  } else {
    x.beginPath(); x.moveTo(56, 76); x.lineTo(104, 84); x.moveTo(200, 76); x.lineTo(152, 84); x.stroke();
    x.beginPath(); x.arc(128, 170, 28, Math.PI * 0.12, Math.PI * 0.88); x.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function shieldTexture(kind) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(256, 256, 40, 256, 256, 256);
  if (kind === "wood") { g.addColorStop(0, "#b07c44"); g.addColorStop(1, "#6e4520"); }
  else { g.addColorStop(0, "#2fe0b2"); g.addColorStop(0.55, "#12b894"); g.addColorStop(1, "#056e58"); }
  x.fillStyle = g; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill();
  x.strokeStyle = kind === "wood" ? "#4a2d12" : "#d8fff5"; x.lineWidth = 16;
  [238, 176, 104].forEach((r) => { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); });
  if (kind === "wood") {
    x.strokeStyle = "rgba(70,40,15,0.55)"; x.lineWidth = 5;
    for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(256 + i * 62, 30); x.lineTo(256 + i * 62, 482); x.stroke(); }
    const crack = (pts, style, w) => {
      x.strokeStyle = style; x.lineWidth = w; x.lineCap = "round"; x.beginPath();
      x.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]);
      x.stroke();
    };
    const cracks = [
      [256, 256, 320, 190, 300, 118, 362, 58],
      [256, 256, 182, 322, 212, 402, 150, 462],
      [256, 256, 352, 302, 432, 290],
      [256, 256, 160, 198, 88, 220],
    ];
    cracks.forEach((p) => crack(p, "#2e1a08", 13));
    cracks.forEach((p) => crack(p, "#39ffa8", 5));
  } else {
    x.strokeStyle = "rgba(255,255,255,0.9)"; x.lineWidth = 7;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      x.beginPath();
      x.moveTo(256 + Math.cos(a) * 72, 256 + Math.sin(a) * 72);
      x.lineTo(256 + Math.cos(a) * 230, 256 + Math.sin(a) * 230);
      x.stroke();
    }
  }
  x.fillStyle = kind === "wood" ? "#5a3a18" : "#eafffa";
  x.beginPath(); x.arc(256, 256, 52, 0, 7); x.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShield(kind, radius) {
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.09, 40),
    [M(0x5a3a18, 0.7),
     new THREE.MeshStandardMaterial({map: shieldTexture(kind), roughness: 0.4,
       emissive: kind === "crystal" ? 0x0a8a6a : 0x063d24,
       emissiveIntensity: kind === "crystal" ? 0.35 : 0.12}),
     M(0x4a2d12, 0.8)]);
  disc.rotation.x = Math.PI / 2;
  grp.add(disc);
  const boss = new THREE.Mesh(new THREE.OctahedronGeometry(radius * 0.26),
    M(kind === "crystal" ? 0xb8fff0 : 0x39ffa8, 0.25,
      {emissive: 0x19d3a2, emissiveIntensity: 1.1, flatShading: true}));
  boss.scale.z = 0.55; boss.position.z = 0.1;
  grp.add(boss);
  return grp;
}

// Avatar Raka dari kode. variant: 1 klasik, 2 penjaga kristal, 3 super chibi.
function makeRaka(variant) {
  const g = new THREE.Group();
  const chibi = variant === 3;
  const guardian = variant === 2;
  const headW = chibi ? 1.34 : 0.94;
  const headH = chibi ? 1.18 : 0.88;
  const headY = chibi ? 1.86 : guardian ? 1.78 : 1.66;
  const bodyW = chibi ? 0.72 : guardian ? 0.8 : 0.82;
  const bodyH = chibi ? 0.56 : guardian ? 0.86 : 0.74;
  const bodyY = chibi ? 0.92 : guardian ? 1.02 : 0.9;
  const hoodie = guardian ? 0x0d5c52 : chibi ? 0x14b8a6 : 0x0e9594;
  const skin = 0xffd9b3;

  if (guardian) {
    // jubah belakang + kerah emas
    const cloak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 1.02, 1.95, 24, 1, true, Math.PI / 2, Math.PI),
      M(0x07332e, 0.9, {side: THREE.DoubleSide}));
    cloak.position.set(0, 1.0, -0.16);
    g.add(cloak);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 28),
      M(0xf2b544, 0.35, {metalness: 0.55}));
    collar.rotation.x = Math.PI / 2.25;
    collar.position.set(0, 1.47, -0.04);
    g.add(collar);
  }

  const head = chibi
    ? new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 22), M(skin, 0.6))
    : new THREE.Mesh(new THREE.BoxGeometry(headW, headH, 0.84), M(skin, 0.62));
  if (chibi) head.scale.set(1.02, 0.92, 0.9);
  head.position.y = headY;
  g.add(head);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(chibi ? 0.94 : 0.88, chibi ? 0.84 : 0.82),
    new THREE.MeshBasicMaterial({
      map: faceTexture(guardian ? "brave" : chibi ? "laugh" : "normal", chibi ? 1.28 : 1, chibi),
      transparent: chibi,
    }));
  face.position.set(0, headY, chibi ? 0.62 : 0.43);
  g.add(face);

  // rambut spike hitam (v2 ujung tosca, v3 spike kecil)
  const hairMat = M(0x14181f, 0.55);
  const cap = chibi
    ? new THREE.Mesh(new THREE.SphereGeometry(0.7, 24, 16), hairMat)
    : new THREE.Mesh(new THREE.BoxGeometry(headW + 0.08, 0.27, 0.92), hairMat);
  if (chibi) { cap.scale.set(1.04, 0.62, 0.94); cap.position.set(0, headY + 0.5, -0.1); }
  else cap.position.y = headY + headH / 2 + 0.1;
  g.add(cap);
  const spikes = chibi ? 5 : 7;
  for (let i = 0; i < spikes; i++) {
    const f = spikes === 1 ? 0 : i / (spikes - 1) - 0.5;
    const s = new THREE.Mesh(
      new THREE.ConeGeometry(chibi ? 0.17 : 0.155, chibi ? 0.44 : 0.56, 5),
      guardian && i % 2 === 0 ? M(0x0e7a68, 0.5) : hairMat);
    s.position.set(f * (chibi ? 0.95 : 0.84),
      headY + (chibi ? 0.78 : headH / 2 + 0.34) + (1 - Math.abs(f) * 2) * 0.1,
      0.02 - Math.abs(f) * 0.14);
    s.rotation.z = -f * 0.65;
    g.add(s);
  }
  if (guardian) {
    // permata dahi kristal
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11),
      M(0x39ffa8, 0.2, {emissive: 0x19d3a2, emissiveIntensity: 1.4, flatShading: true}));
    gem.scale.z = 0.5;
    gem.position.set(0, headY + 0.34, 0.47);
    g.add(gem);
  }

  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, 0.54), M(hoodie, 0.85));
  body.position.y = bodyY;
  g.add(body);
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.055, bodyH * 0.92, 0.03), M(0xe8fff8, 0.5));
  zipper.position.set(0, bodyY, 0.285);
  g.add(zipper);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.06), M(hoodie, 0.9));
  pocket.material = pocket.material.clone();
  pocket.material.color.multiplyScalar(0.8);
  pocket.position.set(0, bodyY - bodyH * 0.28, 0.29);
  g.add(pocket);
  if (guardian) {
    for (const sx of [-1, 1]) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13),
        M(0x39ffa8, 0.2, {emissive: 0x19d3a2, emissiveIntensity: 1.2, flatShading: true}));
      gem.position.set(sx * 0.47, bodyY + bodyH * 0.42, 0.12);
      g.add(gem);
    }
    const belt = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.13, 0.58), M(0xf2b544, 0.4, {metalness: 0.5}));
    belt.position.y = bodyY - bodyH * 0.42;
    g.add(belt);
  }

  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(sx * (bodyW / 2 + 0.08), bodyY + bodyH * 0.36, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.25, chibi ? 0.46 : 0.62, 0.27), M(hoodie, 0.85));
    arm.position.y = chibi ? -0.2 : -0.28;
    pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.27), M(skin, 0.62));
    hand.position.y = chibi ? -0.5 : -0.67;
    pivot.add(hand);
    g.add(pivot);
    arms.push(pivot);
  }
  // lengan kiri memegang perisai, kanan pose per varian
  arms[0].rotation.z = -0.72;
  arms[0].rotation.x = -0.35;
  if (chibi) { arms[1].rotation.z = 2.55; arms[1].rotation.x = -0.2; } // melambai
  else if (guardian) { arms[1].rotation.z = 0.5; arms[1].rotation.x = -0.85; } // tangan ke depan
  else { arms[1].rotation.z = 0.34; arms[1].rotation.x = -0.25; }

  const legTop = bodyY - bodyH / 2;
  for (const sx of [-1, 1]) {
    const legH = legTop - 0.14;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, legH, 0.34),
      M(guardian ? 0x1d2b3a : 0x274156, 0.9));
    leg.position.set(sx * 0.2, 0.14 + legH / 2, 0);
    g.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.54), M(0xf2f2f2, 0.55));
    shoe.position.set(sx * 0.2, 0.08, 0.08);
    g.add(shoe);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.2), M(0x14b8a6, 0.6));
    stripe.position.set(sx * 0.2, 0.1, 0.28);
    g.add(stripe);
  }

  const shield = makeShield(guardian ? "crystal" : "wood", guardian ? 0.68 : chibi ? 0.52 : 0.6);
  shield.position.set(chibi ? -0.78 : -0.84, chibi ? 0.95 : 1.08, 0.42);
  shield.rotation.y = 0.18;
  g.add(shield);
  return g;
}

function makeSinta() {
  const g = new THREE.Group();
  const skin = 0xffd9b3;
  const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.52, 0.85, 18), M(0xec6aa0, 0.85));
  dress.position.y = 0.62; g.add(dress);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.76, 0.74), M(skin, 0.62));
  head.position.y = 1.48; g.add(head);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.7),
    new THREE.MeshBasicMaterial({map: faceTexture("normal", 0.95)}));
  face.position.set(0, 1.48, 0.38); g.add(face);
  const hairMat = M(0xd94f86, 0.6);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.82), hairMat);
  cap.position.y = 1.94; g.add(cap);
  for (const sx of [-0.52, 0.52]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), hairMat);
    bun.position.set(sx, 1.84, 0); g.add(bun);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.85, 0.2), hairMat);
  back.position.set(0, 1.52, -0.36); g.add(back);
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.52, 0.22), M(0xec6aa0, 0.85));
    arm.position.set(sx * 0.44, 0.82, 0.05);
    arm.rotation.z = sx * 0.35;
    g.add(arm);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.44), M(0xffffff, 0.55));
    shoe.position.set(sx * 0.18, 0.07, 0.06); g.add(shoe);
  }
  return g;
}

function buildAvatarScene(variant) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x9a6ab0, 18, 46);
  const camera = new THREE.PerspectiveCamera(42, 720 / 1280, 0.1, 120);

  // langit gradien
  const c = document.createElement("canvas"); c.width = 64; c.height = 512;
  const x = c.getContext("2d");
  const grad = x.createLinearGradient(0, 0, 0, 512);
  if (variant === 2) {
    grad.addColorStop(0, "#160f3d"); grad.addColorStop(0.45, "#4a2a7a");
    grad.addColorStop(0.75, "#b84a8c"); grad.addColorStop(1, "#ffb36b");
  } else if (variant === 3) {
    grad.addColorStop(0, "#3a7bd5"); grad.addColorStop(0.5, "#7ec8f2");
    grad.addColorStop(0.82, "#ffd9ec"); grad.addColorStop(1, "#fff3d6");
  } else {
    grad.addColorStop(0, "#2a1a5e"); grad.addColorStop(0.42, "#7a3a8c");
    grad.addColorStop(0.7, "#e86a92"); grad.addColorStop(1, "#ffd9a0");
  }
  x.fillStyle = grad; x.fillRect(0, 0, 64, 512);
  const skyTex = new THREE.CanvasTexture(c);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({map: skyTex, side: THREE.BackSide, fog: false})));

  scene.add(new THREE.HemisphereLight(0xfff2e0, 0x5a4a8c, 1.15));
  const sun = new THREE.DirectionalLight(0xffe3b3, 2.4);
  sun.position.set(5, 8, 7);
  scene.add(sun);
  const glow = new THREE.PointLight(0x2ee6a8, variant === 2 ? 26 : 12, 9);
  glow.position.set(-1.4, 1.6, 2.2);
  scene.add(glow);

  // pulau kecil melayang
  const island = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.7, 0.42, 36), M(0x4caf7d, 0.95));
  top.position.y = -0.21; island.add(top);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.72, 2.2, 0.5, 36), M(0x8a6a4a, 0.95));
  rim.position.y = -0.62; island.add(rim);
  const under = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.6, 36), M(0x6e5540, 0.95, {flatShading: true}));
  under.rotation.x = Math.PI; under.position.y = -2.1; island.add(under);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.07, 36), M(0xd9c8a8, 0.9));
  plaza.position.y = 0.035; island.add(plaza);
  scene.add(island);

  // kristal latar
  const crystalAt = (cx, cz, h, color) => {
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.42),
      M(color, 0.25, {emissive: color, emissiveIntensity: 0.45, flatShading: true}));
    cr.scale.set(0.75, h, 0.75);
    cr.position.set(cx, h * 0.32, cz);
    cr.rotation.z = cx > 0 ? -0.14 : 0.14;
    scene.add(cr);
  };
  crystalAt(-1.95, -2.1, 2.9, 0x19d3c5);
  crystalAt(2.05, -2.2, 3.4, 0x9a5af2);
  crystalAt(1.55, -2.7, 2.0, 0x19d3c5);
  crystalAt(-1.5, -2.8, 1.8, 0x9a5af2);

  // menara kastil jauh + awan
  for (const [tx, th] of [[-3.1, 3.6], [3.3, 4.3], [2.5, 2.8]]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, th, 12), M(0xe8ddf2, 0.9));
    tower.position.set(tx, th / 2 - 0.6, -7.5);
    scene.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.3, 12), M(0x6a3aa8, 0.8));
    roof.position.set(tx, th + 0.05, -7.5);
    scene.add(roof);
  }
  const cloudMat = M(0xffffff, 1, {transparent: true, opacity: 0.92});
  for (const [cx, cy, cz, s] of [[-3.6, 3.4, -5, 1], [3.8, 4.1, -5.5, 1.25], [-2.8, -1.6, -3.5, 0.9], [3.1, -1.9, -3, 1.05], [0, 4.9, -7, 1.4]]) {
    const cloud = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 - i * 0.07, 14, 10), cloudMat);
      puff.position.set(i * 0.55 - 0.8, Math.sin(i * 1.7) * 0.14, 0);
      puff.scale.y = 0.62;
      cloud.add(puff);
    }
    cloud.position.set(cx, cy, cz);
    cloud.scale.setScalar(s);
    scene.add(cloud);
  }

  // naga biru kecil
  const dragon = new THREE.Group();
  const dMat = M(0x2a9ad8, 0.6);
  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), dMat);
  dBody.scale.set(1.5, 0.85, 0.85); dragon.add(dBody);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), dMat);
  dHead.position.set(0.5, 0.16, 0); dragon.add(dHead);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.85, 4), M(0x7ec8f2, 0.6, {flatShading: true}));
    wing.position.set(-0.05, 0.42, sx * 0.34);
    wing.rotation.set(sx * 0.9, 0, -0.5);
    dragon.add(wing);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 6), M(0xffffff, 0.5));
    horn.position.set(0.42, 0.42, sx * 0.13);
    horn.rotation.z = -0.4;
    dragon.add(horn);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 8), dMat);
  tail.rotation.z = Math.PI / 2.3; tail.position.set(-0.72, 0.05, 0);
  dragon.add(tail);
  dragon.position.set(variant === 2 ? 1.85 : -1.9, 3.2, -3.4);
  dragon.scale.setScalar(0.85);
  dragon.rotation.y = variant === 2 ? -0.5 : 0.55;
  scene.add(dragon);

  const raka = makeRaka(variant);
  raka.position.set(-0.36, 0.07, 0.55);
  raka.rotation.y = 0.1;
  scene.add(raka);

  const sinta = makeSinta();
  sinta.position.set(1.38, 0.07, -0.15);
  sinta.scale.setScalar(0.68);
  sinta.rotation.y = -0.14;
  scene.add(sinta);

  camera.position.set(0.1, 2.25, 8.3);
  camera.lookAt(-0.05, 1.38, 0);
  return {scene, camera};
}

const LABELS = {
  1: ["AVATAR 1", "RAKA KLASIK", "Hoodie teal - perisai kayu retak"],
  2: ["AVATAR 2", "PENJAGA KRISTAL", "Jubah hijau - perisai kristal"],
  3: ["AVATAR 3", "SUPER CHIBI", "Kepala besar - mata besar ekspresif"],
};

export const AvatarStill = ({variant = 1}) => {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [handle] = useState(() => delayRender("build-avatar"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({canvas: canvasRef.current, antialias: true});
    renderer.setSize(720, 1280, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const env = buildAvatarScene(variant);
    stateRef.current = {renderer, env};
    setReady(true);
    continueRender(handle);
    return () => renderer.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s || !ready) return;
    s.renderer.render(s.env.scene, s.env.camera);
  }, [ready]);

  const [tag, title, sub] = LABELS[variant] || LABELS[1];
  return (
    <AbsoluteFill style={{backgroundColor: "#2a1a5e"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 54,
        display: "flex", flexDirection: "column", alignItems: "center",
        fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center",
      }}>
        <div style={{
          backgroundColor: "rgba(8,60,48,0.88)", color: "#7dffd4",
          fontSize: 27, fontWeight: 800, letterSpacing: 4,
          padding: "7px 26px", borderRadius: 999, border: "3px solid #2ee6a8",
        }}>{tag}</div>
        <div style={{
          color: "#ffffff", fontSize: 56, fontWeight: 900, letterSpacing: 1,
          marginTop: 14, textShadow: "0 4px 0 rgba(20,40,60,0.85), 0 10px 26px rgba(0,0,0,0.55)",
        }}>{title}</div>
        <div style={{
          color: "#ffe9c9", fontSize: 31, fontWeight: 700, marginTop: 8,
          textShadow: "0 3px 12px rgba(0,0,0,0.7)",
        }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};
