import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect} from "postprocessing";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";

export const DURATION_S = 60;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => { const p = clamp01((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const pulse = (t, a, b, c) => interpolate(t, [a, b, c], [0, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// jalur posisi [waktu, x, z, y?]
function path(t, pts) {
  if (t <= pts[0][0]) return pts[0].slice(1);
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, ...a] = pts[i - 1], [t1, ...b] = pts[i];
      const p = smooth(t, t0, t1);
      return a.map((v, j) => v + ((b[j] ?? v) - v) * p);
    }
  }
  return pts[pts.length - 1].slice(1);
}

function faceTexture(kind) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d");
  x.clearRect(0, 0, 256, 256);
  x.fillStyle = "rgba(255,150,160,0.5)";
  x.beginPath(); x.ellipse(46, 172, 24, 13, 0, 0, 7); x.ellipse(210, 172, 24, 13, 0, 0, 7); x.fill();
  x.strokeStyle = "#22242a"; x.lineWidth = 10; x.lineCap = "round";
  const eyeDot = (cx) => { x.fillStyle = "#22242a"; x.beginPath(); x.ellipse(cx, 122, 11, 17, 0, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(cx - 3, 114, 4, 0, 7); x.fill(); };
  if (kind === "laugh") {
    x.beginPath(); x.arc(80, 126, 22, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    x.beginPath(); x.arc(176, 126, 22, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    x.fillStyle = "#7a2d20"; x.beginPath(); x.ellipse(128, 184, 32, 26, 0, 0, Math.PI); x.fill();
    x.fillStyle = "#fff"; x.fillRect(102, 178, 52, 10);
  } else if (kind === "shock") {
    eyeDot(80); eyeDot(176);
    x.beginPath(); x.moveTo(56, 76); x.lineTo(104, 88); x.moveTo(200, 76); x.lineTo(152, 88); x.stroke();
    x.fillStyle = "#7a2d20"; x.beginPath(); x.ellipse(128, 194, 15, 20, 0, 0, 7); x.fill();
  } else if (kind === "proud") {
    eyeDot(80); eyeDot(176);
    x.beginPath(); x.moveTo(56, 92); x.lineTo(104, 84); x.moveTo(200, 92); x.lineTo(152, 84); x.stroke();
    x.beginPath(); x.arc(128, 170, 30, Math.PI * 0.15, Math.PI * 0.7); x.stroke();
  } else if (kind === "tired") {
    x.beginPath(); x.moveTo(58, 122); x.lineTo(102, 122); x.moveTo(154, 122); x.lineTo(198, 122); x.stroke();
    x.beginPath(); x.arc(128, 216, 20, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
  } else {
    eyeDot(80); eyeDot(176);
    x.beginPath(); x.arc(128, 172, 26, Math.PI * 0.12, Math.PI * 0.88); x.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function stripeTexture(a, b) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64;
  const x = c.getContext("2d");
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 32, 0, 32, 64); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping; return tex;
}
function skyTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 512;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#1e8fe8"); g.addColorStop(0.55, "#5ec2f2"); g.addColorStop(1, "#cdeffd");
  x.fillStyle = g; x.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});

function makeChibi({shirt, pants, cap = null, hijab = null, apron = false, scale = 1}) {
  const g = new THREE.Group(); g.scale.setScalar(scale);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), M(0xffffff, 0.55));
  head.position.y = 1.72; head.scale.y = 0.94; g.add(head);
  const faces = {};
  for (const k of ["normal", "laugh", "shock", "proud", "tired"]) faces[k] = faceTexture(k);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.74),
    new THREE.MeshBasicMaterial({map: faces.normal, transparent: true}));
  face.position.set(0, 1.7, 0.535); g.add(face);
  if (cap !== null) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), M(cap, 0.6));
    dome.position.y = 1.8; g.add(dome);
    const brim = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), M(cap, 0.6));
    brim.scale.set(1.05, 0.16, 0.85); brim.position.set(0, 1.98, 0.48); brim.rotation.x = 0.22; g.add(brim);
  }
  if (hijab !== null) {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.78), M(hijab, 0.9));
    shell.position.set(0, 1.78, -0.1); shell.rotation.x = -0.32; g.add(shell);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 0.75, 14, 1, true), M(hijab, 0.9, {side: THREE.DoubleSide}));
    drape.position.set(0, 1.18, -0.05); g.add(drape);
  }
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.74, 0.48), M(shirt, 0.85));
  body.position.y = 0.88; g.add(body);
  if (apron) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.72, 0.06),
      new THREE.MeshStandardMaterial({map: stripeTexture("#3a9a5a", "#f2f2e8"), roughness: 0.9}));
    ap.position.set(0, 0.84, 0.27); g.add(ap);
  }
  const arms = [], legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.5, 1.18, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.24), M(shirt, 0.85));
    arm.position.y = -0.26; pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), M(0xffffff, 0.55));
    hand.position.y = -0.6; pivot.add(hand);
    pivot.rotation.z = sx * 0.14; g.add(pivot); arms.push(pivot);
    const lp = new THREE.Group(); lp.position.set(sx * 0.19, 0.52, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.5, 0.32), M(pants, 0.9));
    leg.position.y = -0.25; lp.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.14, 0.48), M(0x2a2a34, 0.6));
    shoe.position.set(0, -0.44, 0.06); lp.add(shoe);
    g.add(lp); legs.push(lp);
  }
  return {group: g, face, faces, arms, legs, head};
}

function makeChicken() {
  const g = new THREE.Group();
  const bodyMat = M(0xf6ead2, 0.9);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), bodyMat);
  body.scale.set(1.25, 1, 0.95); body.position.y = 0.52; g.add(body);
  const headGrp = new THREE.Group(); headGrp.position.set(0.48, 0.88, 0); g.add(headGrp);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), bodyMat); headGrp.add(head);
  for (let i = 0; i < 3; i++) {
    const comb = new THREE.Mesh(new THREE.SphereGeometry(0.1 - Math.abs(i - 1) * 0.025, 8, 8), M(0xe83a3a, 0.6));
    comb.position.set(-0.08 + i * 0.09, 0.26, 0); headGrp.add(comb);
  }
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 8), M(0xf28c1e, 0.6));
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.3, -0.02, 0); headGrp.add(beak);
  for (const sz of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), M(0x18181e, 0.4));
    eye.position.set(0.14, 0.08, sz * 0.2); headGrp.add(eye);
  }
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), M(0xe83a3a, 0.6));
  wattle.position.set(0.16, -0.24, 0); wattle.scale.y = 1.4; headGrp.add(wattle);
  const wings = [];
  for (const sz of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(-0.05, 0.72, sz * 0.36); g.add(pivot);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), M(0xe8d4ae, 0.9));
    wing.scale.set(1.25, 0.75, 0.28); wing.position.set(-0.12, -0.14, sz * 0.08); pivot.add(wing);
    wings.push(pivot);
  }
  for (let i = 0; i < 5; i++) {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 6), M(i % 2 ? 0x8a5a34 : 0x2a7a8a, 0.8));
    tail.position.set(-0.52, 0.78 + (i % 2) * 0.08, (i - 2) * 0.13);
    tail.rotation.z = 0.85; tail.rotation.x = (i - 2) * 0.22; g.add(tail);
  }
  const legs = [];
  for (const sz of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(0.08, 0.3, sz * 0.16); g.add(pivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 6), M(0xf2b13a, 0.7));
    leg.position.y = -0.15; pivot.add(leg);
    legs.push(pivot);
  }
  return {group: g, headGrp, wings, legs};
}

function buildWorld() {
  seed = 7;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfe8fa, 42, 110);
  const camera = new THREE.PerspectiveCamera(52, 720 / 1280, 0.1, 180);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(95, 24, 16),
    new THREE.MeshBasicMaterial({map: skyTexture(), side: THREE.BackSide, fog: false}));
  scene.add(sky);
  scene.add(new THREE.HemisphereLight(0xd8f2ff, 0x8a7a5a, 1.25));
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.6); sun.position.set(9, 14, 7); scene.add(sun);
  const add = (parent, geo, mat, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  };
  // tanah pasar
  const ground = add(scene, new THREE.CylinderGeometry(30, 30, 0.3, 36), M(0xcbb59a, 1), 0, -0.15, -6);
  for (let i = 0; i < 90; i++) {
    const st = add(scene, new THREE.CylinderGeometry(0.5 + rnd() * 0.5, 0.55 + rnd() * 0.5, 0.07, 7),
      M([0xbfae96, 0xd6c4a8, 0xc4b096][i % 3], 1), (rnd() - 0.5) * 26, -0.015, 4 - rnd() * 22);
    st.rotation.y = rnd() * 3;
  }
  // pegunungan + awan + pohon
  for (let i = 0; i < 6; i++) {
    const h = 9 + rnd() * 7;
    add(scene, new THREE.ConeGeometry(8 + rnd() * 5, h, 7), M(i % 2 ? 0x2e8a52 : 0x1e7a62, 1, {flatShading: true}),
      -34 + i * 14, h / 2 - 1, -46 - rnd() * 10);
  }
  const clouds = [];
  const cloudMat = M(0xffffff, 1, {transparent: true, opacity: 0.95});
  for (let i = 0; i < 14; i++) {
    const grp = new THREE.Group();
    grp.position.set((rnd() - 0.5) * 60, 13 + rnd() * 9, -30 - rnd() * 25);
    for (let j = 0; j < 4; j++) {
      const s = add(grp, new THREE.SphereGeometry(1.6 + rnd() * 1.6, 10, 8), cloudMat, j * 2 - 3, rnd() * 0.8, 0);
      s.scale.y = 0.5;
    }
    scene.add(grp); clouds.push(grp);
  }
  const treeAt = (x, z, s) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); scene.add(grp);
    add(grp, new THREE.CylinderGeometry(0.18, 0.3, 1.9, 7), M(0x6a4630, 1), 0, 0.95, 0);
    for (let i = 0; i < 5; i++)
      add(grp, new THREE.SphereGeometry(1 - i * 0.1, 10, 8), M(i % 2 ? 0x3aa855 : 0x2e9448, 0.95),
        (rnd() - 0.5) * 1.4, 2.4 + rnd() * 1.1, (rnd() - 0.5) * 1.2);
  };
  treeAt(-9.5, -9, 1.4); treeAt(10, -10, 1.5); treeAt(-11, -2, 1.1); treeAt(11.5, -3, 1.2); treeAt(0, -17, 1.7);

  // lapak pasar
  const fruitColors = [0xe83a3a, 0xf28c1e, 0xf2d13a, 0x5ac84a, 0x9a4ad8, 0xff6a9a];
  const stall = (x, z, ry, awnA, awnB, kind) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; scene.add(grp);
    const wood = M(0x8a623e, 0.95);
    add(grp, new THREE.BoxGeometry(3.4, 0.18, 1.7), wood, 0, 1.02, 0);
    for (const sx of [-1.55, 1.55]) for (const sz of [-0.7, 0.7])
      add(grp, new THREE.CylinderGeometry(0.07, 0.07, 2.9, 6), wood, sx, 1.45, sz);
    const awn = add(grp, new THREE.BoxGeometry(3.9, 0.1, 2.5),
      new THREE.MeshStandardMaterial({map: stripeTexture(awnA, awnB), roughness: 0.9}), 0, 2.95, 0);
    awn.rotation.x = 0.14;
    // peti + dagangan
    for (let cx = -1; cx <= 1; cx++) {
      add(grp, new THREE.BoxGeometry(1.02, 0.34, 1.3), M(0xa87a4c, 0.95), cx * 1.12, 1.28, 0);
      for (let i = 0; i < 12; i++) {
        const col = kind === "corn" ? 0xf2d13a : fruitColors[Math.floor(rnd() * fruitColors.length)];
        const f = add(grp, kind === "corn" ? new THREE.ConeGeometry(0.13, 0.52, 7) : new THREE.SphereGeometry(0.15, 9, 8),
          M(col, 0.65), cx * 1.12 + (rnd() - 0.5) * 0.78, 1.52 + rnd() * 0.18, (rnd() - 0.5) * 0.95);
        if (kind === "corn") { f.rotation.z = Math.PI / 2.2; f.rotation.y = rnd() * 3; }
      }
    }
    // peti bawah
    add(grp, new THREE.BoxGeometry(0.9, 0.55, 0.9), M(0xb8894f, 0.95), -1.9, 0.28, 0.5, 0.3);
    add(grp, new THREE.BoxGeometry(0.9, 0.55, 0.9), M(0x9a7440, 0.95), 1.95, 0.28, 0.3, -0.2);
    return grp;
  };
  stall(-5.6, -4.5, 0.5, "#e83a3a", "#ffffff", "fruit");
  stall(5.8, -4.8, -0.5, "#2a9ad8", "#ffffff", "fruit");
  stall(-6.2, -10.5, 0.35, "#3aa855", "#ffffff", "fruit");
  stall(6.4, -11, -0.35, "#f28c1e", "#ffffff", "fruit");
  stall(0, -14.5, 0, "#9a4ad8", "#ffffff", "fruit");
  const cornStall = stall(6.1, 0.6, -0.85, "#f2c13a", "#ffffff", "corn");
  const tomatoStall = stall(-6.3, 0.4, 0.85, "#e83a3a", "#fff2d8", "fruit");
  // gantungan pisang
  for (const [gx, gz] of [[-4.2, -3.4], [4.4, -3.7], [-6.8, 0.4]]) {
    for (let i = 0; i < 5; i++) {
      const b = add(scene, new THREE.ConeGeometry(0.09, 0.55, 6), M(0xf2d13a, 0.7), gx + (i - 2) * 0.17, 2.35, gz);
      b.rotation.x = Math.PI; b.rotation.z = (i - 2) * 0.24;
    }
  }
  // kandang ayam
  const cage = new THREE.Group(); cage.position.set(2.6, 0, -2.2); scene.add(cage);
  const cageMat = M(0x7a5a36, 0.9);
  add(cage, new THREE.BoxGeometry(1.5, 0.1, 1.2), cageMat, 0, 0.06, 0);
  add(cage, new THREE.BoxGeometry(1.5, 0.1, 1.2), cageMat, 0, 1.16, 0);
  for (let i = 0; i < 7; i++) {
    add(cage, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), cageMat, -0.66 + i * 0.22, 0.61, 0.58);
    add(cage, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), cageMat, -0.66 + i * 0.22, 0.61, -0.58);
  }
  const cageDoor = new THREE.Group(); cageDoor.position.set(-0.75, 0.61, 0.58); cage.add(cageDoor);
  for (let i = 0; i < 4; i++)
    add(cageDoor, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), M(0x9a7440, 0.9), 0.2 + i * 0.34, 0, 0);
  add(cageDoor, new THREE.BoxGeometry(1.3, 0.09, 0.07), M(0x9a7440, 0.9), 0.66, 0.5, 0);
  add(cageDoor, new THREE.BoxGeometry(1.3, 0.09, 0.07), M(0x9a7440, 0.9), 0.66, -0.5, 0);
  // timbangan
  const scaleGrp = new THREE.Group(); scaleGrp.position.set(-3.0, 1.05, 1.15); scaleGrp.rotation.y = 0.7; scene.add(scaleGrp);
  add(scaleGrp, new THREE.BoxGeometry(0.85, 0.16, 0.85), M(0x3a6a8a, 0.6), 0, 0, 0);
  add(scaleGrp, new THREE.CylinderGeometry(0.07, 0.07, 0.85, 8), M(0x8a94a2, 0.4), 0, 0.48, -0.28);
  const dial = add(scaleGrp, new THREE.CylinderGeometry(0.34, 0.34, 0.12, 20), M(0xffffff, 0.5), 0, 0.95, -0.28);
  dial.rotation.x = Math.PI / 2;
  const needle = add(scaleGrp, new THREE.BoxGeometry(0.05, 0.3, 0.04), M(0xe83a3a, 0.5), 0, 1.05, -0.2);
  const scalePan = add(scaleGrp, new THREE.CylinderGeometry(0.52, 0.38, 0.12, 16), M(0xc8d2dc, 0.35), 0, 0.16, 0.12);
  add(scene, new THREE.BoxGeometry(1.15, 1.05, 1.15), M(0xa87a4c, 0.95), -3.0, 0.52, 1.15, 0.7);
  // keranjang + sandal
  const basket = new THREE.Group(); basket.position.set(3.55, 0, 1.75); scene.add(basket);
  add(basket, new THREE.CylinderGeometry(0.62, 0.46, 0.85, 14, 1, true), M(0xc89a5a, 0.95, {side: THREE.DoubleSide}), 0, 0.44, 0);
  add(basket, new THREE.TorusGeometry(0.62, 0.06, 6, 20), M(0xa87a42, 0.95), 0, 0.87, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++)
    add(basket, new THREE.SphereGeometry(0.17, 9, 8), M(fruitColors[i % 6], 0.65), (rnd() - 0.5) * 0.75, 0.8, (rnd() - 0.5) * 0.75);
  const sandal = new THREE.Group(); sandal.scale.setScalar(1.15); scene.add(sandal);
  add(sandal, new THREE.BoxGeometry(0.3, 0.07, 0.72), M(0x2a9ad8, 0.7), 0, 0, 0);
  const strap = add(sandal, new THREE.TorusGeometry(0.17, 0.045, 6, 12, Math.PI), M(0x1e6aa8, 0.7), 0, 0.04, 0.08);
  // tomat gelinding + biji jagung
  const tomatoes = [];
  for (let i = 0; i < 9; i++) {
    const tom = add(scene, new THREE.SphereGeometry(0.19, 11, 9), M(0xe83a2a, 0.55), 0, -5, 0);
    add(tom, new THREE.ConeGeometry(0.08, 0.12, 6), M(0x3aa855, 0.8), 0, 0.19, 0);
    tomatoes.push(tom);
  }
  const cornBits = [];
  for (let i = 0; i < 22; i++) {
    const bit = add(scene, new THREE.SphereGeometry(0.07, 7, 6), M(0xf2d13a, 0.7), 0, -5, 0);
    cornBits.push(bit);
  }
  // bulu beterbangan
  const featherPos = new Float32Array(90 * 3); const featherBase = [];
  for (let i = 0; i < 90; i++) { const b = [(rnd() - 0.5) * 16, rnd() * 5, 3 - rnd() * 12]; featherBase.push(b); featherPos.set(b, i * 3); }
  const featherGeo = new THREE.BufferGeometry();
  featherGeo.setAttribute("position", new THREE.BufferAttribute(featherPos, 3));
  const feathers = new THREE.Points(featherGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.14, transparent: true, opacity: 0.85, depthWrite: false}));
  scene.add(feathers);

  // karakter
  const bimo = makeChibi({shirt: 0x0e9a9a, pants: 0x2a3a5e, cap: 0xe83a3a});
  scene.add(bimo.group);
  const vendor = makeChibi({shirt: 0xc8a878, pants: 0x5a4632, cap: 0x6a4630, apron: true});
  vendor.group.position.set(4.35, 0, -2.1); vendor.group.rotation.y = -0.5; scene.add(vendor.group);
  const ibu = makeChibi({shirt: 0xd86a9a, pants: 0x7a4a8a, hijab: 0xf2a8c8});
  scene.add(ibu.group);
  const crowdDefs = [
    {shirt: 0xf28c1e, pants: 0x3a5a8a, hijab: 0x5ac8d8},
    {shirt: 0x5ac84a, pants: 0x6a4630, cap: 0x2a6ad8},
    {shirt: 0xffd13a, pants: 0x8a3a5e, hijab: 0xff8a5a},
    {shirt: 0x9a6ad8, pants: 0x2a2a3a},
    {shirt: 0xe86a6a, pants: 0x3a7a5e, hijab: 0x8ad88a},
    {shirt: 0x4a9ad8, pants: 0xe8e0cc, cap: 0x3aa855},
    {shirt: 0xf2f2f2, pants: 0xd86a3a, hijab: 0xc8a8e8},
    {shirt: 0x3a8a7a, pants: 0x5e3a2a},
  ];
  const crowd = crowdDefs.map((d, i) => {
    const c = makeChibi({...d, scale: 0.88 + (i % 3) * 0.09});
    scene.add(c.group); return c;
  });
  const chicken = makeChicken(); scene.add(chicken.group);
  return {scene, camera, bimo, vendor, ibu, crowd, chicken, cageDoor, tomatoes, cornBits,
    basket, sandal, needle, clouds, feathers, featherBase};
}

const CAPTIONS = words.map((w) => ({
  text: " " + w.text, startMs: w.startMs, endMs: w.endMs, timestampMs: w.startMs, confidence: 1,
}));

export const AyamKaburPasar = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [handle] = useState(() => delayRender("build-world"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({canvas: canvasRef.current, antialias: true});
    renderer.setSize(720, 1280, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const env = buildWorld();
    const composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType});
    composer.addPass(new RenderPass(env.scene, env.camera));
    composer.addPass(new EffectPass(env.camera,
      new BloomEffect({intensity: 0.35, luminanceThreshold: 0.55, luminanceSmoothing: 0.2, mipmapBlur: true}),
      new VignetteEffect({offset: 0.28, darkness: 0.42}),
      new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC}),
    ));
    stateRef.current = {renderer, env, composer};
    setReady(true); continueRender(handle);
    return () => renderer.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s || !ready) return;
    const e = s.env;
    const setFace = (ch, kind) => {
      if (ch.face.material.map !== ch.faces[kind]) { ch.face.material.map = ch.faces[kind]; ch.face.material.needsUpdate = true; }
    };
    // Bimo: hook lari -> lapak -> kejar -> ... -> pulang -> rumah
    const [bx, bz] = path(t, [
      [0, -4.8, 4.1], [4.6, 1.8, 4.2], [5.6, 0.7, 1.1], [11, 0.95, -0.5],
      [16.5, 1.25, -1.15], [19, 0.1, 1.5], [21.5, -1.7, 2.7], [24.5, -1.55, 2.9],
      [27, -1.45, 2.75], [30.5, -1.3, 2.9], [32.5, 1.85, 3.35], [35.5, 2.05, 3.3],
      [37.5, 2.75, 3.85], [41, 2.65, 3.9], [43, 1.2, 4.05], [46.5, -1.8, 4.05],
      [48.5, -1.6, 3.7], [60, -1.6, 3.7],
    ]);
    const running = (t < 4.6) || (t > 18.5 && t < 36) || (t > 41 && t < 46.5);
    const runPh = t * (running ? 11 : 3.2);
    const bobAmp = running ? 0.14 : 0.035;
    e.bimo.group.position.set(bx, Math.abs(Math.sin(runPh)) * bobAmp, bz);
    const lean = running ? 0.24 : 0.02;
    e.bimo.group.rotation.x = lean;
    e.bimo.group.rotation.y = t < 5 ? 1.05 : t < 11 ? 0.45 : t < 18 ? 0.7
      : t < 25 ? -0.9 : t < 31 ? -0.5 : t < 36 ? 0.8 : t < 42 ? 0.95
      : t < 47 ? -1.05 : 0.25;
    const armSwing = running ? 1.05 : 0.18;
    e.bimo.arms[0].rotation.x = Math.sin(runPh) * armSwing - (t > 10 && t < 16 ? 1.5 : 0);
    e.bimo.arms[1].rotation.x = -Math.sin(runPh) * armSwing - (t > 41 && t < 47 ? 0.9 + Math.sin(t * 6) * 0.35 : 0);
    e.bimo.legs[0].rotation.x = Math.sin(runPh) * (running ? 0.95 : 0.06);
    e.bimo.legs[1].rotation.x = -Math.sin(runPh) * (running ? 0.95 : 0.06);
    setFace(e.bimo, t < 5 ? "shock" : t < 16 ? "proud" : t < 19 ? "shock"
      : t < 31 ? "tired" : t < 36 ? "shock" : t < 47 ? "proud"
      : t < 53 ? "shock" : "laugh");
    // Ayam
    const [cx, cz, cy] = path(t, [
      [0, -2.4, 4.35, 0], [4.6, 4.3, 4.15, 0], [5.6, 2.6, -2.2, 0.18], [16.8, 2.6, -2.2, 0.18],
      [18.2, 2.45, -0.7, 1.55], [19.6, 0.5, 1.9, 0], [21.8, -2.9, 2.75, 0.35], [24.5, -4.35, 3.35, 0],
      [25.7, -3.75, 2.35, 0.75], [26.5, -2.92, 1.24, 1.3], [30.5, -2.92, 1.24, 1.3],
      [31.4, 0.4, 3.35, 1.15], [32.2, 3.55, 1.75, 0.68],
      [35.8, 4.55, 3.15, 0], [37.5, 4.35, 3.8, 0], [41, 4.35, 3.8, 0],
      [43.5, 2.5, 4.45, 0], [46.8, -0.2, 4.5, 0], [48.5, 0.15, 4.0, 0], [60, 0.15, 4.0, 0],
    ]);
    const chickenRun = (t < 4.6) || (t > 18.2 && t < 26.5) || (t > 30.5 && t < 37.5) || (t > 41.5 && t < 47);
    e.chicken.group.position.set(cx, cy + (chickenRun ? Math.abs(Math.sin(t * 13)) * 0.12 : 0), cz);
    e.chicken.group.rotation.y = t < 5 ? -1.35 : t < 17 ? 2.6 : t < 25 ? 1.9
      : t < 31 ? 0.25 : t < 37 ? -2.2 : t < 42 ? 0.7 : t < 47 ? 1.75 : -0.5;
    const flap = chickenRun || (t > 17.6 && t < 19.6) ? Math.sin(t * 26) * 0.85 : Math.sin(t * 3) * 0.1;
    e.chicken.wings[0].rotation.x = flap; e.chicken.wings[1].rotation.x = -flap;
    e.chicken.legs[0].rotation.x = chickenRun ? Math.sin(t * 15) * 0.9 : 0;
    e.chicken.legs[1].rotation.x = chickenRun ? -Math.sin(t * 15) * 0.9 : 0;
    const peck = (t > 37.5 && t < 41.5) ? Math.max(0, Math.sin(t * 7)) * 0.75 : 0;
    e.chicken.headGrp.rotation.z = -peck + (t > 47 ? Math.sin(t * 2.2) * 0.14 : 0);
    e.cageDoor.rotation.y = -smooth(t, 16.6, 17.4) * 1.9;
    // pedagang
    e.vendor.arms[0].rotation.x = t > 15.5 && t < 18 ? -1.7 : t > 26 && t < 31 ? -2.2 + Math.sin(t * 9) * 0.3 : -0.4;
    e.vendor.arms[1].rotation.x = t > 26 && t < 31 ? -2.2 + Math.cos(t * 9) * 0.3 : -0.4;
    e.vendor.group.position.y = t > 26 && t < 31 ? Math.abs(Math.sin(t * 8)) * 0.09 : 0;
    setFace(e.vendor, t > 18 && t < 25 ? "shock" : t > 25 ? "laugh" : "normal");
    // ibu muncul di akhir
    const ibuIn = smooth(t, 47, 48.2);
    e.ibu.group.visible = t > 46.6;
    e.ibu.group.position.set(5.2 - ibuIn * 3.45, Math.abs(Math.sin(t * 3.4)) * 0.03, 3.75);
    e.ibu.group.rotation.y = -0.35;
    e.ibu.arms[0].rotation.x = t > 48.5 && t < 53 ? -1.65 : -0.35;
    e.ibu.arms[1].rotation.x = t > 53 ? -2.1 + Math.sin(t * 8) * 0.3 : -0.35;
    setFace(e.ibu, t < 53 ? "proud" : "laugh");
    // keramaian jalan-jalan + kaget saat tomat
    const crowdHome = [[-3.9, -1.6], [-4.4, -6.4], [-1.9, -5.9], [1.9, -6.6],
      [-7.6, 2.9], [7.7, 3.1], [-0.7, -8.6], [4.1, -8.9]];
    e.crowd.forEach((c, i) => {
      const [hx, hz] = crowdHome[i];
      const wander = Math.sin(t * 0.32 + i * 1.9) * 0.55;
      const startle = pulse(t, 21.8, 22.4, 24.2) * (i === 4 || i === 0 ? 1 : 0.35);
      c.group.position.set(hx + wander, Math.abs(Math.sin(t * 5.2 + i * 2)) * 0.055 + startle * 0.34, hz + Math.cos(t * 0.27 + i) * 0.4);
      c.group.rotation.y = Math.cos(t * 0.32 + i * 1.9) > 0 ? 1.25 : -1.25;
      c.arms[0].rotation.x = startle > 0.25 ? -2.6 : Math.sin(t * 5.2 + i * 2) * 0.55;
      c.arms[1].rotation.x = startle > 0.25 ? -2.6 : -Math.sin(t * 5.2 + i * 2) * 0.55;
      c.legs[0].rotation.x = Math.sin(t * 5.2 + i * 2) * 0.5;
      c.legs[1].rotation.x = -Math.sin(t * 5.2 + i * 2) * 0.5;
      setFace(c, startle > 0.3 ? "shock" : t > 53 ? "laugh" : "normal");
    });
    // tomat gelinding 21.8+
    e.tomatoes.forEach((tom, i) => {
      const p = clamp01((t - 21.8 - i * 0.16) / 3.2);
      tom.visible = t > 21.8 && t < 31;
      const ang = i * 0.85;
      tom.position.set(-4.5 + Math.cos(ang) * p * (2.2 + (i % 3) * 0.7), 0.19 + Math.abs(Math.sin(p * 9 + i)) * 0.24 * (1 - p),
        3.15 + Math.sin(ang) * p * 1.15 + p * 0.9);
      tom.rotation.x = p * 11 + i; tom.rotation.z = p * 7;
    });
    // jarum timbangan
    e.needle.rotation.z = t > 26.5 && t < 30.5 ? -0.9 + Math.sin(t * 13) * 0.28 * Math.exp(-(t - 26.5) * 0.7) : 0.75;
    // sandal terangkat 33.5-35.8
    const sandalUp = smooth(t, 33.2, 33.9) * (1 - smooth(t, 35.6, 36.3));
    e.sandal.visible = t > 31.5 && t < 38;
    e.sandal.position.set(2.75 + sandalUp * 0.25, 0.95 + sandalUp * 0.55, 2.45 + sandalUp * 1.15);
    e.sandal.rotation.set(sandalUp * 0.7, t * sandalUp * 2.2, sandalUp * 0.5);
    e.basket.rotation.z = pulse(t, 32.2, 32.7, 33.6) * 0.22 * Math.sin(frame * 1.7);
    // biji jagung ditabur 42-47
    e.cornBits.forEach((bit, i) => {
      const at = 42.3 + i * 0.2;
      const p = clamp01((t - at) / 0.55);
      bit.visible = t > at && t < 52;
      const [sx, sz] = path(Math.min(at, 46.8), [[41, 2.65, 3.9], [43, 1.2, 4.05], [46.5, -1.8, 4.05]]);
      bit.position.set(sx + Math.sin(i * 2.7) * 0.5 * p, 1.15 - p * p * 1.08, sz + 0.45 + Math.cos(i * 1.9) * 0.35 * p);
    });
    // bulu + awan
    const pos = e.feathers.geometry.attributes.position;
    const featherAmp = (t > 17.6 && t < 30) ? 1 : 0.35;
    for (let i = 0; i < e.featherBase.length; i++) {
      const [x, y, z] = e.featherBase[i];
      pos.setXYZ(i, x + Math.sin(t * 0.9 + i * 1.6) * 0.8 * featherAmp,
        0.4 + ((y + t * 0.24) % 5.2), z + Math.cos(t * 0.7 + i) * 0.5);
    }
    pos.needsUpdate = true;
    e.clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.04 + i * 2.3) * 0.0035; });

    // kamera
    const shots = [
      [0, 0.2, 2.5, 12.5, 0.0, 1.1, 3.4],
      [4.8, 3.4, 2.6, 9.6, 1.4, 1.25, -0.6],
      [8, -2.2, 2.3, 8.4, 1.2, 1.3, -0.8],
      [12.5, -0.2, 2.2, 7.8, 1.5, 1.15, -1.4],
      [16, 5.0, 2.4, 8.0, 2.3, 1.1, -1.8],
      [19, -1.6, 2.7, 10.4, -1.0, 1.0, 2.0],
      [22.5, -5.2, 2.8, 10.2, -2.8, 0.95, 2.4],
      [26, -0.6, 2.9, 8.6, -2.7, 1.5, 1.2],
      [29.5, 0.6, 3.0, 10.2, -2.0, 1.3, 1.6],
      [32.5, 5.9, 2.5, 9.4, 2.9, 1.05, 2.3],
      [36, 0.4, 2.5, 9.8, 3.6, 0.9, 3.2],
      [39, 6.6, 2.4, 9.0, 3.9, 0.8, 3.6],
      [42.5, 0.2, 2.8, 12.2, 0.4, 1.0, 4.0],
      [46, -4.8, 2.6, 10.6, -0.9, 1.1, 4.0],
      [48.5, 0.1, 2.5, 9.8, 0.1, 1.25, 3.8],
      [52.5, -3.0, 2.4, 8.8, 0.1, 1.3, 3.8],
      [55.5, 0, 2.9, 12.6, 0, 1.25, 3.7],
    ];
    let cur = shots[0], nxt = null;
    for (let i = 0; i < shots.length; i++) if (t >= shots[i][0]) { cur = shots[i]; nxt = shots[i + 1] || null; }
    let cam = cur.slice(1);
    cam[0] += Math.sin(t * 0.4) * 0.28; cam[1] += Math.sin(t * 0.55) * 0.1;
    if (nxt && t > nxt[0] - 0.8) {
      const p = smooth(t, nxt[0] - 0.8, nxt[0]);
      cam = cam.map((v, i) => v + (nxt[i + 1] - v) * p);
    }
    const shake = (pulse(t, 18.1, 18.4, 19.2) + pulse(t, 21.8, 22.1, 22.9)) * 0.045 * Math.sin(frame * 2.7);
    e.camera.position.set(cam[0] + shake, cam[1] + shake * 0.6, cam[2]);
    e.camera.lookAt(cam[3], cam[4], cam[5]);
    s.composer.render();
  }, [frame, fps, ready, t]);

  const titleO = interpolate(t, [0.25, 0.9, 3.8, 4.7], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const endO = interpolate(t, [55.8, 56.8, 59.6, 60], [0, 1, 1, 0.97], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const label = t >= 26.8 && t < 30.3 ? "BERATNYA PAS!"
    : t >= 33.6 && t < 36 ? "LHO, SANDAL?!"
    : t >= 49.8 && t < 53.2 ? "AYAM TETANGGA?!" : null;

  return (
    <AbsoluteFill style={{backgroundColor: "#5ec2f2", fontFamily: "sans-serif"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      <Audio src={staticFile("audio.mp3")} />
      <div style={{position: "absolute", top: 104, left: 26, right: 26, textAlign: "center", opacity: titleO,
        color: "#ffffff", fontSize: 88, fontWeight: 900, lineHeight: 1.06,
        textShadow: "0 5px 0 #c22e2e, 0 10px 34px rgba(20,60,110,0.65)"}}>
        AYAM KABUR<br />DI PASAR!
      </div>
      {label && (
        <div style={{position: "absolute", top: 292, left: 40, right: 40, textAlign: "center",
          color: "#fff200", fontSize: 74, fontWeight: 900, letterSpacing: 1,
          textShadow: "0 5px 0 #b85c00, 0 10px 30px rgba(60,30,0,0.55)"}}>
          {label}
        </div>
      )}
      <div style={{position: "absolute", bottom: 252, left: 34, right: 34}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={54} activeColor="#ffe600" />
      </div>
      <div style={{position: "absolute", top: 392, left: 44, right: 44, textAlign: "center", opacity: endO,
        color: "#ffffff", fontSize: 56, fontWeight: 900, lineHeight: 1.3,
        textShadow: "0 5px 0 #c22e2e, 0 10px 32px rgba(20,60,110,0.7)"}}>
        Kamu pernah<br />dikejar ayam juga?
      </div>
    </AbsoluteFill>
  );
};
