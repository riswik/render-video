import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {BloomEffect, ChromaticAberrationEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect, BlendFunction} from "postprocessing";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";

export const DURATION_S = 67;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => { const p = clamp01((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const pulse = (t, a, b, c) => interpolate(t, [a, b, c], [0, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
let seed = 42;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function faceTexture(kind, skin = "#ffd9b3") {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = skin; x.fillRect(0, 0, 256, 256);
  x.fillStyle = "rgba(255,130,150,0.55)";
  x.beginPath(); x.ellipse(52, 168, 26, 14, 0, 0, 7); x.ellipse(204, 168, 26, 14, 0, 0, 7); x.fill();
  const eye = (cx, open = 1) => {
    x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx, 118, 24, 30 * open, 0, 0, 7); x.fill();
    if (open > 0.3) {
      x.fillStyle = "#173a2e"; x.beginPath(); x.ellipse(cx, 122, 13, 19, 0, 0, 7); x.fill();
      x.fillStyle = "#2ee6a8"; x.beginPath(); x.ellipse(cx, 126, 8, 12, 0, 0, 7); x.fill();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(cx - 4, 112, 5, 0, 7); x.fill();
    }
  };
  x.strokeStyle = "#3a2418"; x.lineWidth = 9; x.lineCap = "round";
  if (kind === "laugh") {
    x.beginPath(); x.arc(82, 122, 24, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
    x.beginPath(); x.arc(174, 122, 24, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
    x.fillStyle = "#7a2d20"; x.beginPath(); x.ellipse(128, 182, 34, 26, 0, 0, Math.PI); x.fill();
    x.fillStyle = "#fff"; x.fillRect(100, 176, 56, 10);
  } else if (kind === "sad") {
    eye(82); eye(174);
    x.beginPath(); x.moveTo(58, 74); x.lineTo(104, 92); x.moveTo(198, 74); x.lineTo(152, 92); x.stroke();
    x.beginPath(); x.arc(128, 212, 22, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
  } else if (kind === "brave") {
    eye(82); eye(174);
    x.beginPath(); x.moveTo(56, 84); x.lineTo(106, 98); x.moveTo(200, 84); x.lineTo(150, 98); x.stroke();
    x.beginPath(); x.moveTo(104, 190); x.lineTo(152, 190); x.stroke();
  } else if (kind === "scared") {
    eye(82); eye(174);
    x.beginPath(); x.moveTo(58, 70); x.lineTo(104, 82); x.moveTo(198, 70); x.lineTo(152, 82); x.stroke();
    x.fillStyle = "#7a2d20"; x.beginPath(); x.ellipse(128, 192, 16, 20, 0, 0, 7); x.fill();
  } else {
    eye(82); eye(174);
    x.beginPath(); x.arc(128, 172, 26, Math.PI * 0.12, Math.PI * 0.88); x.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function shieldTexture(kind) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const x = c.getContext("2d");
  const grad = x.createRadialGradient(256, 256, 40, 256, 256, 256);
  if (kind === "wood") { grad.addColorStop(0, "#a9743f"); grad.addColorStop(1, "#6e4520"); }
  else if (kind === "bronze") { grad.addColorStop(0, "#e8a34e"); grad.addColorStop(1, "#8a5520"); }
  else { grad.addColorStop(0, "#25c79e"); grad.addColorStop(0.55, "#12b894"); grad.addColorStop(1, "#067a63"); }
  x.fillStyle = grad; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill();
  x.strokeStyle = kind === "crystal" ? "#d8fff5" : "#4a2d12"; x.lineWidth = 16;
  [238, 178, 104].forEach((r) => { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); });
  if (kind === "wood") {
    x.strokeStyle = "rgba(70,40,15,0.5)"; x.lineWidth = 5;
    for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(256 + i * 62, 30); x.lineTo(256 + i * 62, 482); x.stroke(); }
    x.strokeStyle = "#2e1a08"; x.lineWidth = 11; x.lineCap = "round";
    const crack = (pts) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); };
    crack([256, 256, 320, 190, 300, 120, 360, 60]);
    crack([256, 256, 180, 320, 210, 400, 150, 460]);
    crack([256, 256, 350, 300, 430, 290]);
    crack([256, 256, 160, 200, 90, 220]);
  } else {
    x.strokeStyle = kind === "crystal" ? "rgba(255,255,255,0.85)" : "rgba(255,230,180,0.8)"; x.lineWidth = 7;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      x.beginPath(); x.moveTo(256 + Math.cos(a) * 70, 256 + Math.sin(a) * 70);
      x.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232); x.stroke();
    }
  }
  x.fillStyle = kind === "crystal" ? "#eafffa" : "#5a3a18";
  x.beginPath(); x.arc(256, 256, 52, 0, 7); x.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function skyTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 512;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#2a1a5e"); g.addColorStop(0.42, "#7a3a8c");
  g.addColorStop(0.68, "#e86a92"); g.addColorStop(0.86, "#ffb36b"); g.addColorStop(1, "#ffd9a0");
  x.fillStyle = g; x.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

const M = (color, rough = 0.8, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});

function makeChibi({hair, hoodie, pants, skin = "#ffd9b3", hairStyle = "spike"}) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.82), M(new THREE.Color(skin).getHex(), 0.65));
  head.position.y = 1.62; g.add(head);
  const faces = {};
  for (const k of ["normal", "sad", "laugh", "brave", "scared"]) faces[k] = faceTexture(k, skin);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.8),
    new THREE.MeshBasicMaterial({map: faces.normal}));
  face.position.set(0, 1.62, 0.42); g.add(face);
  const hairMat = M(hair, 0.55);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.26, 0.9), hairMat);
  cap.position.y = 2.16; g.add(cap);
  if (hairStyle === "spike") {
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.52, 5), hairMat);
      s.position.set(-0.42 + i * 0.14, 2.34 + (i % 2) * 0.1, 0.05 - Math.abs(i - 3) * 0.05);
      s.rotation.z = (i - 3) * 0.22; g.add(s);
    }
  } else {
    for (const sx of [-0.56, 0.56]) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), hairMat);
      bun.position.set(sx, 2.02, 0); g.add(bun);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.9, 0.24), hairMat);
    back.position.set(0, 1.72, -0.38); g.add(back);
  }
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.52), M(hoodie, 0.85));
  body.position.y = 0.86; g.add(body);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.06), M(hoodie, 0.9));
  pocket.material.color.multiplyScalar(0.82); pocket.position.set(0, 0.72, 0.29); g.add(pocket);
  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.46, 1.14, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.26), M(hoodie, 0.85));
    arm.position.y = -0.28; pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.26), M(new THREE.Color(skin).getHex(), 0.65));
    hand.position.y = -0.66; pivot.add(hand);
    pivot.rotation.z = sx * 0.16; g.add(pivot); arms.push(pivot);
  }
  const legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.2, 0.52, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.52, 0.34), M(pants, 0.9));
    leg.position.y = -0.26; pivot.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.52), M(0xf2f2f2, 0.6));
    shoe.position.set(0, -0.52, 0.07); pivot.add(shoe);
    g.add(pivot); legs.push(pivot);
  }
  return {group: g, face, faces, arms, legs, head};
}

function makeShield(kind, radius = 0.62) {
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.09, 36),
    [M(0x5a3a18, 0.7),
     new THREE.MeshStandardMaterial({map: shieldTexture(kind), roughness: 0.45,
       emissive: kind === "crystal" ? 0x0a8a6a : 0x000000, emissiveIntensity: kind === "crystal" ? 0.16 : 0}),
     M(0x4a2d12, 0.8)]);
  disc.rotation.x = Math.PI / 2; grp.add(disc);
  const boss = new THREE.Mesh(new THREE.OctahedronGeometry(radius * 0.24),
    M(kind === "crystal" ? 0xb8fff0 : 0x8a6a3a, 0.25,
      {emissive: kind === "crystal" ? 0x19d3a2 : 0x000000, emissiveIntensity: 0.8, flatShading: true}));
  boss.scale.z = 0.55; boss.position.z = 0.1; grp.add(boss);
  return grp;
}

function buildWorld() {
  seed = 42;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x8a5a9c, 26, 70);
  const camera = new THREE.PerspectiveCamera(52, 720 / 1280, 0.1, 160);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16),
    new THREE.MeshBasicMaterial({map: skyTexture(), side: THREE.BackSide, fog: false}));
  scene.add(sky);
  scene.add(new THREE.HemisphereLight(0xffd9ec, 0x4a3a7a, 1.15));
  const sun = new THREE.DirectionalLight(0xffc98a, 2.4); sun.position.set(8, 10, 6); scene.add(sun);
  const fill = new THREE.PointLight(0x9a7aff, 30, 30, 1.8); fill.position.set(-6, 5, 6); scene.add(fill);
  const glow = new THREE.PointLight(0x19e6a8, 0, 18, 1.6); glow.position.set(0, 2, 2); scene.add(glow);

  const add = (parent, geo, mat, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  };

  // pulau utama
  const island = new THREE.Group(); scene.add(island);
  add(island, new THREE.CylinderGeometry(11, 9.2, 1.4, 28), M(0x8a7a9c, 0.95), 0, -0.7, -3);
  const rock = add(island, new THREE.ConeGeometry(9.2, 9, 9), M(0x6a5a82, 1, {flatShading: true}), 0, -5.8, -3);
  rock.rotation.x = Math.PI;
  add(island, new THREE.CylinderGeometry(11, 11, 0.24, 28), M(0xb8a8cc, 0.9), 0, 0.1, -3);
  // pola plaza
  for (let i = 0; i < 3; i++) {
    const ring = add(island, new THREE.TorusGeometry(2.2 + i * 1.7, 0.07, 6, 40),
      M(i % 2 ? 0x8a6ab8 : 0xd8c8ec, 0.85), 0, 0.24, 0);
    ring.rotation.x = Math.PI / 2;
  }

  // kastil akademi
  const castle = new THREE.Group(); castle.position.set(0, 0.2, -10.5); scene.add(castle);
  const wall = M(0xe8ddf2, 0.9), roof = M(0x6a3aa8, 0.75), trim = M(0x9a5ad8, 0.7);
  add(castle, new THREE.BoxGeometry(9.5, 4.6, 2.6), wall, 0, 2.3, 0);
  add(castle, new THREE.BoxGeometry(10.1, 0.5, 3), trim, 0, 4.8, 0);
  const tower = (x, h, r) => {
    add(castle, new THREE.CylinderGeometry(r, r * 1.12, h, 12), wall, x, h / 2, 0.4);
    add(castle, new THREE.ConeGeometry(r * 1.45, r * 2.4, 12), roof, x, h + r * 1.15, 0.4);
    add(castle, new THREE.OctahedronGeometry(0.22), M(0x2ee6c8, 0.2, {emissive: 0x12b894, emissiveIntensity: 1.8, flatShading: true}), x, h + r * 2.5, 0.4);
  };
  tower(-4.4, 6.4, 1.15); tower(4.4, 6.4, 1.15); tower(0, 9.2, 1.5); tower(-2.3, 5.2, 0.85); tower(2.3, 5.2, 0.85);
  // gerbang + jendela menyala
  add(castle, new THREE.BoxGeometry(2.2, 3.2, 0.3), M(0x4a2d6a, 0.9), 0, 1.6, 1.36);
  const winMat = M(0xffc96b, 0.4, {emissive: 0xff9a2e, emissiveIntensity: 1.5});
  for (let i = 0; i < 14; i++) {
    add(castle, new THREE.BoxGeometry(0.42, 0.72, 0.1), winMat,
      -4 + (i % 7) * 1.34, 2.2 + Math.floor(i / 7) * 1.7, 1.34);
  }
  // kristal raksasa
  const crystals = [];
  const crystalMat = M(0x1fd8b8, 0.15, {emissive: 0x0a9a7a, emissiveIntensity: 0.95, flatShading: true, transparent: true, opacity: 0.94});
  const crystalAt = (x, z, h, tilt) => {
    const grp = new THREE.Group(); grp.position.set(x, 0.2, z); scene.add(grp);
    for (let i = 0; i < 4; i++) {
      const cr = add(grp, new THREE.OctahedronGeometry(0.5 + rnd() * 0.4), crystalMat,
        (rnd() - 0.5) * 1.4, h * (0.35 + rnd() * 0.4), (rnd() - 0.5) * 1.2);
      cr.scale.y = h / (0.9 + rnd() * 0.7); cr.rotation.z = tilt + (rnd() - 0.5) * 0.5;
      crystals.push(cr);
    }
  };
  crystalAt(-6.4, -6.5, 4.6, 0.22); crystalAt(6.6, -6, 5.2, -0.2);
  crystalAt(-7.6, -1.5, 2.6, 0.3); crystalAt(8.8, -5.8, 2.0, -0.3);
  // pohon sakura + lentera
  const lanterns = [];
  const treeAt = (x, z, s) => {
    const grp = new THREE.Group(); grp.position.set(x, 0.2, z); grp.scale.setScalar(s); scene.add(grp);
    add(grp, new THREE.CylinderGeometry(0.16, 0.26, 1.7, 7), M(0x5a3a28, 1), 0, 0.85, 0);
    for (let i = 0; i < 5; i++) {
      add(grp, new THREE.SphereGeometry(0.85 - i * 0.09, 10, 8), M(i % 2 ? 0xffa8c8 : 0xffc4dc, 0.95),
        (rnd() - 0.5) * 1.3, 2 + rnd() * 0.9, (rnd() - 0.5) * 1.1);
    }
  };
  treeAt(-5.4, -3.4, 1.15); treeAt(6.9, -6.4, 1.2); treeAt(-3.4, -7.6, 0.95); treeAt(3.8, -7.4, 1.0);
  const lanternAt = (x, z) => {
    const grp = new THREE.Group(); grp.position.set(x, 0.2, z); scene.add(grp);
    add(grp, new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), M(0x3a2a4a, 0.8), 0, 1.3, 0);
    const lamp = add(grp, new THREE.BoxGeometry(0.44, 0.56, 0.44),
      M(0xffd98a, 0.4, {emissive: 0xffa63e, emissiveIntensity: 2.2}), 0, 2.85, 0);
    add(grp, new THREE.ConeGeometry(0.42, 0.3, 4), roof, 0, 3.28, 0);
    lanterns.push(lamp);
  };
  lanternAt(-3.2, 1.8); lanternAt(3.2, 1.8); lanternAt(-4.6, -4.6); lanternAt(4.6, -4.6);

  // jembatan tali ke pulau kecil kanan
  const bridge = new THREE.Group(); scene.add(bridge);
  const planks = [];
  for (let i = 0; i < 14; i++) {
    const p = i / 13;
    const plank = add(bridge, new THREE.BoxGeometry(0.62, 0.09, 1.7), M(i % 2 ? 0x9a6a42 : 0x8a5c36, 0.95),
      6.4 + p * 9.0, -0.4 - Math.sin(p * Math.PI) * 1.15, -2.5);
    planks.push(plank);
  }
  const ropeMat = M(0xc8b090, 1);
  for (const dz of [-0.85, 0.85]) {
    for (let i = 0; i < 13; i++) {
      const p = i / 13, q = (i + 1) / 13;
      const a = new THREE.Vector3(6.4 + p * 9.0, 0.75 - Math.sin(p * Math.PI) * 1.15, -2.5 + dz);
      const b = new THREE.Vector3(6.4 + q * 9.0, 0.75 - Math.sin(q * Math.PI) * 1.15, -2.5 + dz);
      const len = a.distanceTo(b);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 5), ropeMat);
      seg.position.copy(a).lerp(b, 0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      bridge.add(seg);
    }
  }
  const islet = new THREE.Group(); islet.position.set(20.5, -1.2, -2.5); scene.add(islet);
  add(islet, new THREE.CylinderGeometry(3.4, 2.6, 1, 16), M(0x9a8ab2, 0.95), 0, 0, 0);
  const isletRock = add(islet, new THREE.ConeGeometry(2.6, 4.4, 8), M(0x6a5a82, 1, {flatShading: true}), 0, -2.7, 0);
  isletRock.rotation.x = Math.PI;
  crystalAt(20.5, -3.6, 2.4, 0.15);
  // pulau jauh + awan
  const clouds = [];
  const cloudMat = M(0xffe4f0, 1, {transparent: true, opacity: 0.92});
  for (let i = 0; i < 26; i++) {
    const grp = new THREE.Group();
    const ang = rnd() * Math.PI * 2, rad = 17 + rnd() * 26;
    grp.position.set(Math.cos(ang) * rad, -4.5 + rnd() * 7, -8 + Math.sin(ang) * rad * 0.7);
    for (let j = 0; j < 4; j++) {
      const s = add(grp, new THREE.SphereGeometry(1.4 + rnd() * 1.8, 10, 8), cloudMat, j * 1.7 - 2.4, rnd() * 0.7, (rnd() - 0.5) * 1.6);
      s.scale.y = 0.52;
    }
    scene.add(grp); clouds.push(grp);
  }
  for (let i = 0; i < 5; i++) {
    const grp = new THREE.Group();
    grp.position.set(-26 + i * 13 + rnd() * 4, 2 + rnd() * 5, -34 - rnd() * 12);
    add(grp, new THREE.CylinderGeometry(3.2, 2.4, 1, 12), M(0x8a7aa8, 1), 0, 0, 0);
    const r = add(grp, new THREE.ConeGeometry(2.4, 4.6, 7), M(0x655482, 1, {flatShading: true}), 0, -2.8, 0);
    r.rotation.x = Math.PI;
    add(grp, new THREE.ConeGeometry(1.1, 2.6, 8), roof, 0, 2.2, 0);
    scene.add(grp); clouds.push(grp);
  }
  // air terjun tepi pulau
  const falls = add(scene, new THREE.PlaneGeometry(2.6, 8.5),
    new THREE.MeshBasicMaterial({color: 0x9ae8ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide}),
    -8.6, -4.2, -6.5, 0.7);

  // karakter
  const raka = makeChibi({hair: 0x1c2a4a, hoodie: 0x0e7a7a, pants: 0xe8e0cc});
  scene.add(raka.group);
  const sinta = makeChibi({hair: 0xff5a8a, hoodie: 0xffa63e, pants: 0x7a4ad8, hairStyle: "bun"});
  sinta.group.scale.setScalar(0.82); scene.add(sinta.group);
  const friendDefs = [
    {hair: 0x6a3a1c, hoodie: 0xd84a4a, pants: 0x2a3a6a},
    {hair: 0xe8c84a, hoodie: 0x3a6ad8, pants: 0xe8e0cc},
    {hair: 0x2a2a3a, hoodie: 0x8a4ad8, pants: 0x3a3a4a},
    {hair: 0x1c6a4a, hoodie: 0xf2f2f2, pants: 0xd86a3a},
  ];
  const friends = friendDefs.map((d) => { const f = makeChibi(d); scene.add(f.group); return f; });
  // perisai teman-teman (baja, emas, kristal, perunggu)
  const friendShields = [makeShield("bronze", 0.52), makeShield("crystal", 0.52), makeShield("bronze", 0.52), makeShield("crystal", 0.52)];
  friendShields.forEach((s, i) => { s.position.set(0, 0.9, 0.5); s.scale.setScalar(0.88); friends[i].group.add(s); });

  // perisai Raka: kayu -> perunggu -> kristal + kepingan
  const shieldWood = makeShield("wood", 0.66);
  const shieldBronze = makeShield("bronze", 0.7);
  const shieldCrystal = makeShield("crystal", 0.78);
  const shieldGrp = new THREE.Group(); shieldGrp.position.set(0, 0.94, 0.55); shieldGrp.scale.setScalar(0.92);
  shieldGrp.add(shieldWood, shieldBronze, shieldCrystal);
  raka.group.add(shieldGrp);
  const shards = [];
  for (let i = 0; i < 10; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.07),
      M(i % 3 ? 0x8a5c36 : 0x2ee6a8, 0.6, {emissive: i % 3 ? 0x000000 : 0x0a9a6a, emissiveIntensity: 1.2}));
    sh.visible = false; scene.add(sh); shards.push(sh);
  }
  // lentera jatuh
  const fallingLantern = new THREE.Group(); scene.add(fallingLantern);
  add(fallingLantern, new THREE.BoxGeometry(0.85, 1.05, 0.85),
    M(0xffd98a, 0.4, {emissive: 0xffa63e, emissiveIntensity: 2.6}), 0, 0, 0);
  add(fallingLantern, new THREE.ConeGeometry(0.8, 0.55, 4), roof, 0, 0.82, 0);
  add(fallingLantern, new THREE.CylinderGeometry(0.05, 0.05, 1.6, 5), ropeMat, 0, 1.7, 0);
  // reruntuhan jembatan
  const debris = [];
  for (let i = 0; i < 6; i++) {
    const d = add(scene, new THREE.BoxGeometry(0.8, 0.16, 0.5), M(0x8a5c36, 0.95), 0, -10, 0);
    debris.push(d);
  }

  // naga bara
  const dragon = new THREE.Group(); scene.add(dragon);
  const dMat = M(0x2a7ab8, 0.65, {flatShading: true});
  const dBelly = M(0xbfe8ff, 0.8, {flatShading: true});
  const dBody = add(dragon, new THREE.SphereGeometry(1.25, 12, 10), dMat, 0, 0, 0);
  dBody.scale.set(1.9, 1, 1);
  add(dragon, new THREE.SphereGeometry(0.95, 10, 8), dBelly, 0.5, -0.45, 0).scale.set(1.7, 0.8, 0.85);
  const dHead = new THREE.Group(); dHead.position.set(2.7, 0.55, 0); dragon.add(dHead);
  add(dHead, new THREE.BoxGeometry(1.35, 0.95, 1.05), dMat, 0, 0, 0);
  add(dHead, new THREE.BoxGeometry(0.85, 0.5, 0.8), dMat, 0.85, -0.28, 0);
  for (const sz of [-1, 1]) {
    const horn = add(dHead, new THREE.ConeGeometry(0.17, 1.05, 6), M(0xe8dcc8, 0.6), -0.55, 0.72, sz * 0.4);
    horn.rotation.z = 0.75; horn.rotation.x = sz * 0.3;
    const eyeM = add(dHead, new THREE.SphereGeometry(0.14, 8, 8),
      M(0xffb02e, 0.3, {emissive: 0xff7a00, emissiveIntensity: 3}), 0.42, 0.22, sz * 0.54);
    eyeM.scale.z = 0.5;
    for (let i = 0; i < 3; i++) {
      const tooth = add(dHead, new THREE.ConeGeometry(0.07, 0.3, 5), M(0xffffff, 0.5), 0.55 + i * 0.34, -0.62, sz * 0.3);
      tooth.rotation.x = Math.PI;
    }
  }
  const wings = [];
  for (const sz of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(0.2, 0.95, sz * 0.8); dragon.add(pivot);
    const wing = new THREE.Mesh(new THREE.ConeGeometry(2.0, 5.2, 4),
      M(0x3aa8d8, 0.8, {flatShading: true, side: THREE.DoubleSide, transparent: true, opacity: 0.96, emissive: 0x4a1030, emissiveIntensity: 0.7}));
    wing.scale.set(1, 1, 0.16); wing.position.set(-0.5, 0.95, sz * 2.15);
    wing.rotation.x = sz * (Math.PI / 2 - 0.25); wing.rotation.z = 0.35;
    pivot.add(wing); wings.push(pivot);
  }
  const tailSegs = [];
  for (let i = 0; i < 6; i++) {
    const seg = add(dragon, new THREE.SphereGeometry(0.78 - i * 0.11, 9, 8), dMat, -2.2 - i * 0.95, 0.1 + i * 0.16, 0);
    tailSegs.push(seg);
    const spike = add(dragon, new THREE.ConeGeometry(0.16, 0.55, 5), M(0xe85a3a, 0.6, {flatShading: true}), -2.2 - i * 0.95, 0.85 - i * 0.06, 0);
    tailSegs.push(spike);
  }
  for (const sx of [-1.3, 1.3]) for (const sz of [-0.75, 0.75]) {
    const leg = add(dragon, new THREE.CylinderGeometry(0.3, 0.22, 1.25, 7), dMat, sx, -1.25, sz);
    leg.rotation.z = sx > 0 ? -0.25 : 0.25;
  }
  const breath = new THREE.Mesh(new THREE.ConeGeometry(1.5, 7.5, 12, 1, true),
    new THREE.MeshBasicMaterial({color: 0xff7a1e, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false}));
  breath.position.set(7.2, -0.6, 0); breath.rotation.z = Math.PI / 2 + 0.32; dragon.add(breath);

  // kubah pelindung
  const dome = new THREE.Mesh(new THREE.SphereGeometry(12.5, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshBasicMaterial({color: 0x2ee6c8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false}));
  dome.position.set(0, 0.1, -3); scene.add(dome);
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(12.5, 0.09, 6, 60),
    new THREE.MeshBasicMaterial({color: 0xb8fff0, transparent: true, opacity: 0}));
  domeRing.rotation.x = Math.PI / 2; domeRing.position.set(0, 0.3, -3); scene.add(domeRing);

  // partikel: kilau + hujan api
  const mkPoints = (n, color, size, opacity) => {
    const pos = new Float32Array(n * 3); const base = [];
    for (let i = 0; i < n; i++) {
      const b = [(rnd() - 0.5) * 26, rnd() * 13, -12 + rnd() * 18];
      base.push(b); pos.set(b, i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending}));
    scene.add(pts); return {pts, base};
  };
  const sparkles = mkPoints(240, 0xa8ffe8, 0.13, 0.85);
  const fireRain = mkPoints(260, 0xff8a2e, 0.17, 0);
  const petals = mkPoints(130, 0xffb8d4, 0.11, 0.8);

  return {scene, camera, raka, sinta, friends, shieldGrp, shieldWood, shieldBronze, shieldCrystal,
    shards, fallingLantern, debris, planks, dragon, wings, breath, dome, domeRing, glow, sun, fill,
    sparkles, fireRain, petals, clouds, crystals, falls, sky};
}

const CAPTIONS = words.map((w) => ({
  text: " " + w.text, startMs: w.startMs, endMs: w.endMs, timestampMs: w.startMs, confidence: 1,
}));

export const DesignStill = ({variant = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = variant === 1 ? 56 : variant === 2 ? 28 : 52;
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
    const noise = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true});
    noise.blendMode.opacity.value = 0.1;
    composer.addPass(new EffectPass(env.camera,
      new BloomEffect({intensity: 0.75, luminanceThreshold: 0.32, luminanceSmoothing: 0.15, mipmapBlur: true}),
      noise,
      new VignetteEffect({offset: 0.22, darkness: 0.62}),
      new ChromaticAberrationEffect({offset: [0.0005, 0.0005]}),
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
    const bob = (ph, amp = 0.05, sp = 2.4) => Math.abs(Math.sin(t * sp + ph)) * amp;

    // posisi karakter per beat
    const bridgeBeat = smooth(t, 24.5, 25.5) * (1 - smooth(t, 34.5, 35.5));
    const rakaJump = pulse(t, 17.6, 18.6, 19.6) * 0.85;
    const rakaX = -0.9 + smooth(t, 17.4, 18.6) * 1.15 + bridgeBeat * 5.6
      - smooth(t, 44.5, 46) * 0.4 + smooth(t, 58, 60) * -0.4;
    const rakaZ = 0.6 - bridgeBeat * 3.1 + smooth(t, 44.5, 46) * 1.5;
    e.raka.group.position.set(rakaX, 0.22 + bob(0, 0.035) + rakaJump + bridgeBeat * -0.55, rakaZ);
    e.raka.group.rotation.y = 0.14 * Math.sin(t * 0.9) + bridgeBeat * -0.5;
    const raiseArms = Math.max(smooth(t, 17.8, 18.6) * (1 - smooth(t, 23.5, 24.5)),
      smooth(t, 27.5, 28.5) * (1 - smooth(t, 34, 35)),
      smooth(t, 45.5, 47));
    e.raka.arms[0].rotation.x = -raiseArms * 1.9 - 0.55;
    e.raka.arms[1].rotation.x = -raiseArms * 1.9 - 0.55;
    e.raka.arms[0].rotation.z = -0.16 - raiseArms * 0.35;
    e.raka.arms[1].rotation.z = 0.16 + raiseArms * 0.35;
    e.shieldGrp.position.y = 0.94 + raiseArms * 0.62;
    e.shieldGrp.position.z = 0.52 + raiseArms * 0.12;
    e.shieldGrp.scale.setScalar(0.92 * (1 + pulse(t, 21.5, 23, 24.5) * 0.16 + pulse(t, 32, 33.5, 35) * 0.18
      + smooth(t, 51.5, 53.5) * 0.3));
    e.shieldGrp.rotation.z = 0.06 * Math.sin(t * 1.7);
    // tahap perisai
    const shatter1 = t > 19.9 && t < 21.6, shatter2 = t > 30.6 && t < 32.2, shatter3 = t > 48 && t < 51.6;
    e.shieldWood.visible = t < 19.9;
    e.shieldBronze.visible = t >= 21.6 && t < 48;
    e.shieldCrystal.visible = t >= 51.6;
    const shatterP = shatter1 ? (t - 19.9) / 1.7 : shatter2 ? (t - 30.6) / 1.6 : shatter3 ? (t - 48) / 3.6 : -1;
    e.shards.forEach((sh, i) => {
      if (shatterP < 0) { sh.visible = false; return; }
      sh.visible = true;
      const ang = (i / 10) * Math.PI * 2 + 0.4;
      const spread = Math.sin(Math.min(1, shatterP) * Math.PI) * (1.5 + (i % 3) * 0.45);
      const cx = rakaX, cy = 1.55 + raiseArms * 0.5, cz = rakaZ + 0.65;
      sh.position.set(cx + Math.cos(ang) * spread, cy + Math.sin(ang) * spread * 0.8 + shatterP * 0.4, cz + Math.sin(i * 2.4) * spread * 0.35);
      sh.rotation.set(t * (2 + i * 0.3), t * 1.7 + i, i);
      sh.scale.setScalar(1 + (shatter3 ? shatterP * 0.7 : 0));
    });
    e.glow.position.set(rakaX, 1.8, rakaZ + 1.2);
    e.glow.intensity = pulse(t, 20.8, 22.2, 24) * 30 + pulse(t, 31.4, 32.8, 34.5) * 34
      + pulse(t, 50, 52.2, 55) * 34 + smooth(t, 54, 56) * 16;

    // wajah Raka
    const rakaFace = t < 10.5 ? "sad" : t < 14 ? "sad" : t < 19.9 ? "brave" : t < 24 ? "normal"
      : t < 39 ? "brave" : t < 44.5 ? "scared" : t < 58 ? "brave" : "normal";
    if (e.raka.face.material.map !== e.raka.faces[rakaFace]) {
      e.raka.face.material.map = e.raka.faces[rakaFace]; e.raka.face.material.needsUpdate = true;
    }
    // Sinta
    const sintaScared = t > 15.5 && t < 23.5;
    e.sinta.group.position.set(1.55 - smooth(t, 58, 60) * 0.55, 0.22 + bob(2, sintaScared ? 0.02 : 0.06), 0.75);
    e.sinta.group.rotation.y = -0.25 + 0.1 * Math.sin(t * 1.3);
    e.sinta.arms[0].rotation.x = sintaScared ? -2.5 : -0.4 - bob(1, 0.5, 3);
    e.sinta.arms[1].rotation.x = sintaScared ? -2.5 : -0.4 - bob(3.4, 0.5, 3);
    const sintaFace = sintaScared ? "scared" : t > 21.5 ? "laugh" : "normal";
    if (e.sinta.face.material.map !== e.sinta.faces[sintaFace]) {
      e.sinta.face.material.map = e.sinta.faces[sintaFace]; e.sinta.face.material.needsUpdate = true;
    }
    // teman-teman: tertawa -> takut -> berkumpul
    const laugh = smooth(t, 10.5, 11.2) * (1 - smooth(t, 13.8, 14.6));
    const gather = smooth(t, 58, 60.5);
    const friendPos = [[-2.6, -0.6], [-1.9, -1.9], [2.7, -1.2], [3.4, 0.4]];
    const gatherPos = [[-1.7, 0.9], [-2.3, -0.5], [2.2, 0.7], [2.9, -0.7]];
    e.friends.forEach((f, i) => {
      const px = friendPos[i][0] + (gatherPos[i][0] - friendPos[i][0]) * gather + bridgeBeat * (i < 2 ? 6.8 : 5.4);
      const pz = friendPos[i][1] + (gatherPos[i][1] - friendPos[i][1]) * gather - bridgeBeat * 1.6;
      f.group.position.set(px, 0.22 + bob(i * 1.7, 0.05 + laugh * 0.1, 2.4 + laugh * 3.4) - bridgeBeat * 0.4, pz);
      f.group.rotation.y = (i % 2 ? -0.3 : 0.3) + laugh * 0.14 * Math.sin(t * 9 + i * 2);
      f.group.rotation.z = laugh * 0.1 * Math.sin(t * 10 + i * 1.6);
      const scared = t > 39.5 && t < 56;
      f.arms[0].rotation.x = scared ? -2.3 : -0.5 - laugh * 0.9 * Math.abs(Math.sin(t * 8 + i));
      f.arms[1].rotation.x = scared ? -2.3 : -0.5 - laugh * 0.9 * Math.abs(Math.cos(t * 8 + i));
      const ff = laugh > 0.4 ? "laugh" : scared ? "scared" : gather > 0.5 ? "laugh" : "normal";
      if (f.face.material.map !== f.faces[ff]) { f.face.material.map = f.faces[ff]; f.face.material.needsUpdate = true; }
    });

    // lentera jatuh 15.8-19.9, terpental sesudahnya
    const lantP = clamp01((t - 15.8) / 4.1);
    if (t < 15.8) e.fallingLantern.position.set(1.55, 9.5, 0.75);
    else if (t < 19.9) e.fallingLantern.position.set(1.55 - lantP * 0.7, 9.5 - lantP * lantP * 7.4, 0.75);
    else {
      const q = clamp01((t - 19.9) / 2.2);
      e.fallingLantern.position.set(0.85 - q * 3.4, 2.1 + Math.sin(q * Math.PI) * 1.6 - q * q * 3.4, 0.75 + q * 1.2);
    }
    e.fallingLantern.rotation.z = t > 15.8 ? (t - 15.8) * 0.55 : 0.08 * Math.sin(t);
    e.fallingLantern.visible = t < 24;

    // jembatan runtuh 25.8-34
    e.planks.forEach((p, i) => {
      const base = -0.4 - Math.sin((i / 13) * Math.PI) * 1.15;
      const fall = i >= 4 && i <= 9 ? smooth(t, 25.8 + Math.abs(i - 6.5) * 0.22, 28.5 + Math.abs(i - 6.5) * 0.22) : 0;
      const recover = smooth(t, 34.5, 35.5);
      p.position.y = base - fall * (1 - recover) * (5.5 + (i % 3));
      p.rotation.z = fall * (1 - recover) * (i % 2 ? 0.9 : -0.7);
      p.rotation.x = fall * (1 - recover) * 0.5;
    });
    e.debris.forEach((d, i) => {
      const p = clamp01((t - 26 - i * 0.3) / 3.4);
      d.visible = t > 25.8 && t < 35;
      d.position.set(7.6 + i * 0.7, 0.6 - p * p * 7, -2.5 + Math.sin(i * 2.2) * 0.7);
      d.rotation.set(t * 1.4 + i, i * 1.3, t + i);
    });

    // naga: datang 39, menyerang 40.5-54, mundur 56-60
    const dragonIn = smooth(t, 38.6, 41.5), dragonOut = smooth(t, 56, 60.5);
    const orbit = t * 0.16;
    const dx = -17 + dragonIn * 12.5 + Math.sin(orbit) * 3.2 + dragonOut * -15;
    const dy = 9.5 - dragonIn * 2.6 + Math.sin(t * 0.85) * 0.55 + dragonOut * 6;
    const dz = -13 + dragonIn * 4.5 + Math.cos(orbit) * 2.4 - dragonOut * 9;
    e.dragon.position.set(dx, dy, dz);
    e.dragon.rotation.y = -0.5 + Math.cos(orbit) * 0.35 + dragonOut * 0.9;
    e.dragon.rotation.z = 0.1 * Math.sin(t * 0.85);
    e.dragon.scale.setScalar(1.12);
    e.wings[0].rotation.x = Math.sin(t * 3.1) * 0.5;
    e.wings[1].rotation.x = -Math.sin(t * 3.1) * 0.5;
    const breathing = (pulse(t, 40.6, 41.4, 44) + pulse(t, 46, 46.8, 49)) * (1 - dragonOut);
    e.breath.material.opacity = breathing * 0.34;
    e.breath.scale.set(1, 0.7 + breathing * 0.5, 1);
    // langit menggelap saat naga
    const dark = smooth(t, 38.8, 41) * (1 - smooth(t, 54.5, 58));
    e.sun.intensity = 2.4 - dark * 1.35;
    e.fill.intensity = 30 - dark * 12;
    e.scene.fog.color.setHSL(0.78, 0.32, 0.52 - dark * 0.24);
    e.sky.material.color.setScalar(1 - dark * 0.42);

    // kubah 54.5+
    const domeP = smooth(t, 54.3, 56.2);
    e.dome.scale.setScalar(Math.max(0.001, domeP));
    e.dome.material.opacity = domeP * (0.16 + 0.05 * Math.sin(t * 2.2));
    e.domeRing.scale.setScalar(Math.max(0.001, domeP));
    e.domeRing.material.opacity = domeP * 0.75;

    // partikel
    const upd = (sys, fn) => {
      const pos = sys.pts.geometry.attributes.position;
      for (let i = 0; i < sys.base.length; i++) {
        const [x, y, z] = fn(sys.base[i], i);
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
    };
    upd(e.sparkles, ([x, y, z], i) => [x + Math.sin(t * 0.5 + i) * 0.6, (y + t * 0.32) % 13, z]);
    upd(e.petals, ([x, y, z], i) => [x + Math.sin(t * 0.9 + i * 1.7) * 1.1, 11 - ((11 - y + t * 0.55) % 11.5), z]);
    e.fireRain.pts.material.opacity = dark * 0.9;
    upd(e.fireRain, ([x, y, z], i) => [x + Math.sin(i * 3.1) * 1.4, 13 - ((13 - y + t * 6.5) % 13.5), z]);
    e.clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.05 + i * 2.1) * 0.0022; });
    e.crystals.forEach((c, i) => { c.rotation.y = t * 0.14 + i; });
    e.falls.material.opacity = 0.34 + 0.1 * Math.sin(t * 2.6);

    // kamera per beat
    const shots = [
      [0, 0, 3.4, 15.5, 0, 2.2, -4],
      [4, -4.6, 2.4, 9.5, -0.4, 1.5, -1],
      [7, 1.8, 1.9, 5.6, -0.8, 1.35, 0.4],
      [11, -2.6, 1.8, 6.4, -0.4, 1.3, 0.2],
      [14.5, 3.4, 2.2, 7.6, 0.5, 1.5, 0.4],
      [18, 0.4, 2.0, 6.2, 0.3, 1.7, 0.5],
      [21.5, -2.2, 2.3, 6.8, 0.25, 1.7, 0.5],
      [24.5, 0.6, 3.6, 11.5, 6.8, 0.4, -2.5],
      [28, 1.6, 3.0, 9.8, 6.4, 0.7, -2.5],
      [32, 1.0, 3.2, 10.6, 6.2, 0.9, -2.3],
      [35, 0, 3.0, 13.5, 0, 2.6, -4],
      [39.5, -5.5, 3.6, 11, -1.5, 3.4, -5],
      [44, 2.6, 2.0, 7.4, -0.2, 1.7, 0.8],
      [47.5, -1.9, 1.9, 6.0, -0.15, 1.75, 1.1],
      [51, 0, 2.4, 8.6, 0, 2.0, 0.6],
      [54.5, 0, 4.6, 16.5, 0, 2.6, -3.5],
      [58.5, 3.8, 2.6, 10.5, 0, 1.8, -0.5],
      [61.5, 0, 2.3, 9.6, 0, 1.55, 0.3],
    ];
    let cur = shots[0], nxt = null;
    for (let i = 0; i < shots.length; i++) if (t >= shots[i][0]) { cur = shots[i]; nxt = shots[i + 1] || null; }
    let cam = cur.slice(1);
    // drift pelan dalam shot
    cam[0] += Math.sin(t * 0.35) * 0.35; cam[1] += Math.sin(t * 0.5) * 0.12;
    if (nxt && t > nxt[0] - 0.85) {
      const p = smooth(t, nxt[0] - 0.85, nxt[0]);
      const target = nxt.slice(1);
      cam = cam.map((v, i) => v + (target[i] - v) * p);
    }
    const shakeAmp = pulse(t, 19.8, 20.1, 20.9) * 0.07 + pulse(t, 25.8, 26.2, 27.4) * 0.06
      + pulse(t, 40.8, 41.3, 42.4) * 0.05 + pulse(t, 51.4, 51.9, 53) * 0.08;
    const shake = shakeAmp * Math.sin(frame * 2.9) * Math.sin(frame * 1.1);
    e.camera.position.set(cam[0] + shake, cam[1] + shake * 0.7, cam[2]);
    e.camera.lookAt(cam[3], cam[4], cam[5]);

    // === DESAIN STILL: pose & kamera per varian (adegan kode yang sama) ===
    e.dome.material.opacity = 0; e.domeRing.material.opacity = 0;
    e.fireRain.pts.material.opacity = 0;
    e.breath.material.opacity = 0;
    e.shards.forEach((sh) => { sh.visible = false; });
    e.fallingLantern.visible = false;
    e.debris.forEach((d) => { d.visible = false; });
    e.planks.forEach((p, i) => { p.position.y = -0.4 - Math.sin((i / 13) * Math.PI) * 1.15; p.rotation.set(0,0,0); });
    e.sun.intensity = 2.4; e.sky.material.color.setScalar(1);
    e.shieldWood.visible = variant !== 3;
    e.shieldBronze.visible = false;
    e.shieldCrystal.visible = variant === 3;
    e.glow.intensity = 10;
    if (variant === 1) {
      // Wide: Raka foreground kiri, kastil + jembatan kanan, naga kecil di langit
      e.raka.group.position.set(-2.3, 0.22, 2.8); e.raka.group.rotation.y = 0.25;
      e.sinta.group.position.set(-0.9, 0.22, 1.4);
      e.friends.forEach((f, i) => f.group.position.set(1.2 + i * 1.15, 0.22, 0.6 - (i % 2) * 0.9));
      e.dragon.position.set(5.2, 8.2, -9); e.dragon.rotation.y = -0.7; e.dragon.scale.setScalar(0.55);
      e.camera.position.set(0.5, 4.4, 19.5); e.camera.lookAt(0.4, 3.0, -4);
    } else if (variant === 2) {
      // Close-up di jembatan: Raka tengah papan, Sinta di belakang, naga di atas
      e.raka.group.position.set(12.6, -1.05, -2.5); e.raka.group.rotation.y = 1.15;
      e.sinta.group.position.set(11.4, -0.95, -2.5); e.sinta.group.rotation.y = 1.15;
      e.friends.forEach((f, i) => f.group.position.set(4.6 - i * 0.2, 0.22, -0.6 + i * 1.0));
      e.dragon.position.set(7.5, 4.8, -8); e.dragon.rotation.y = -1.1; e.dragon.scale.setScalar(0.5);
      e.camera.position.set(18.2, 3.0, 2.2); e.camera.lookAt(11.4, 0.4, -2.6);
    } else {
      // Low angle kristal: Raka di pulau kecil, perisai kristal, kubah cahaya tipis
      e.raka.group.position.set(19.2, -0.48, -1.6); e.raka.group.rotation.y = -0.35;
      e.sinta.group.position.set(20.9, -0.48, -0.9);
      e.friends.forEach((f, i) => f.group.position.set(18.2 + i * 1.25, -0.48, -3.9));
      e.dragon.position.set(15.5, 5.8, -7.5); e.dragon.rotation.y = -0.4; e.dragon.scale.setScalar(0.5);
      e.dome.position.set(20.5, -0.6, -2.5); e.dome.scale.setScalar(0.42); e.dome.material.opacity = 0.07;
      e.glow.position.set(19.2, 1.2, -0.6);
      e.camera.position.set(20.4, 1.6, 10.5); e.camera.lookAt(20.2, 1.4, -2.5);
    }
    e.raka.arms[0].rotation.x = -0.9; e.raka.arms[1].rotation.x = -0.9;
    e.shieldGrp.position.set(0, 1.0, 0.58); e.shieldGrp.scale.setScalar(1.05);
    s.composer.render();
  }, [frame, fps, ready, t]);

  const titleO = 0 * interpolate(t, [0.3, 1.1, 3.6, 4.6], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const endO = 0 * interpolate(t, [61.8, 63, 66.6, 67], [0, 1, 1, 0.96], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const flash = 0 * [19.9, 30.6, 51.6].reduce((acc, at) =>
    acc + interpolate(t, [at, at + 0.14, at + 0.55], [0, 0.32, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}), 0);
  const rank = null;
  const rankO = rank ? interpolate(t, [0, 1], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) : 0;

  return (
    <AbsoluteFill style={{backgroundColor: "#2a1a5e", fontFamily: "sans-serif"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      
      <AbsoluteFill style={{backgroundColor: "#d8fff2", opacity: Math.min(flash, 0.55)}} />
      <div style={{position: "absolute", top: 110, left: 30, right: 30, textAlign: "center", opacity: titleO,
        color: "#ffffff", fontSize: 84, fontWeight: 900, lineHeight: 1.08, textShadow: "0 4px 30px rgba(40,10,80,0.95)"}}>
        PERISAI RETAK<br />RAKA
      </div>
      {rank && (
        <div style={{position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", opacity: rankO,
          color: rank[1], fontSize: 72, fontWeight: 900, letterSpacing: 3,
          textShadow: "0 4px 26px rgba(20,5,50,0.95), 0 0 44px rgba(46,230,200,0.55)"}}>
          {rank[0]}
        </div>
      )}
      <div style={{position: "absolute", opacity: 0, bottom: 250, left: 34, right: 34}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={54} activeColor="#2ee6c8" />
      </div>
      <div style={{position: "absolute", top: 380, left: 44, right: 44, textAlign: "center", opacity: endO,
        color: "#eafffa", fontSize: 52, fontWeight: 800, lineHeight: 1.32, textShadow: "0 4px 26px rgba(20,5,50,0.95)"}}>
        Retakan adalah tempat<br />keberanian tumbuh.
      </div>
    </AbsoluteFill>
  );
};
