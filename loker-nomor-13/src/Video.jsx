import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect} from "postprocessing";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";
import lines from "./lines.json";

export const DURATION_S = 84;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => { const p = clamp01((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const pulse = (t, a, b, c) => interpolate(t, [a, b, c], [0, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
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
const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
function faceTexture(kind) {
  return canvasTex(256, 256, (x) => {
    x.clearRect(0, 0, 256, 256);
    x.fillStyle = "rgba(255,150,160,0.45)";
    x.beginPath(); x.ellipse(42, 176, 24, 12, 0, 0, 7); x.ellipse(214, 176, 24, 12, 0, 0, 7); x.fill();
    x.strokeStyle = "#1c1e26"; x.lineWidth = 11; x.lineCap = "round";
    const eye = (cx, big = 1) => {
      x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx, 124, 25 * big, 32 * big, 0, 0, 7); x.fill();
      x.fillStyle = "#3a2a1e"; x.beginPath(); x.ellipse(cx, 128, 14 * big, 22 * big, 0, 0, 7); x.fill();
      x.fillStyle = "#14141c"; x.beginPath(); x.ellipse(cx, 130, 8 * big, 14 * big, 0, 0, 7); x.fill();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(cx - 5, 116, 5, 0, 7); x.arc(cx + 6, 140, 3, 0, 7); x.fill();
      x.strokeStyle = "#1c1e26"; x.lineWidth = 9;
      x.beginPath(); x.arc(cx, 122, 27 * big, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
    };
    if (kind === "angry") {
      eye(78); eye(178);
      x.lineWidth = 13;
      x.beginPath(); x.moveTo(48, 70); x.lineTo(106, 96); x.moveTo(208, 70); x.lineTo(150, 96); x.stroke();
      x.beginPath(); x.arc(128, 222, 24, Math.PI * 1.18, Math.PI * 1.82); x.stroke();
    } else if (kind === "shock") {
      eye(78, 1.18); eye(178, 1.18);
      x.lineWidth = 10;
      x.beginPath(); x.moveTo(52, 66); x.lineTo(104, 78); x.moveTo(204, 66); x.lineTo(152, 78); x.stroke();
      x.fillStyle = "#7a2d20"; x.beginPath(); x.ellipse(128, 198, 16, 22, 0, 0, 7); x.fill();
    } else if (kind === "talk") {
      eye(78); eye(178);
      x.beginPath(); x.moveTo(54, 82); x.lineTo(102, 76); x.moveTo(202, 82); x.lineTo(154, 76); x.stroke();
      x.fillStyle = "#7a2d20"; x.beginPath(); x.ellipse(128, 192, 24, 17, 0, 0, 7); x.fill();
      x.fillStyle = "#fff"; x.fillRect(108, 180, 40, 9);
    } else if (kind === "sad") {
      eye(78); eye(178);
      x.beginPath(); x.moveTo(52, 92); x.lineTo(104, 72); x.moveTo(204, 92); x.lineTo(152, 72); x.stroke();
      x.beginPath(); x.arc(128, 218, 20, Math.PI * 1.2, Math.PI * 1.8); x.stroke();
    } else {
      eye(78); eye(178);
      x.beginPath(); x.moveTo(54, 82); x.lineTo(102, 76); x.moveTo(202, 82); x.lineTo(154, 76); x.stroke();
      x.beginPath(); x.arc(128, 176, 26, Math.PI * 0.15, Math.PI * 0.85); x.stroke();
    }
  });
}

function makeStudent({skin, hair, hairStyle, jacket, tie, skirt = false, scale = 1}) {
  const g = new THREE.Group(); g.scale.setScalar(scale);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 26, 20), M(skin, 0.55));
  head.position.y = 1.86; head.scale.y = 1.02; g.add(head);
  const faces = {};
  for (const k of ["normal", "talk", "angry", "shock", "sad"]) faces[k] = faceTexture(k);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.84),
    new THREE.MeshBasicMaterial({map: faces.normal, transparent: true}));
  face.position.set(0, 1.84, 0.605); g.add(face);
  const hairMat = M(hair, 0.65);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.625, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  cap.position.set(0, 1.98, -0.04); cap.rotation.x = -0.18; g.add(cap);
  if (hairStyle === "spike") {
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62 - Math.abs(i - 3) * 0.06, 6), hairMat);
      s.position.set((i - 3) * 0.17, 2.62 - Math.abs(i - 3) * 0.07, -0.02);
      s.rotation.z = -(i - 3) * 0.28; g.add(s);
    }
  } else if (hairStyle === "long") {
    for (const sx of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.5), hairMat);
      panel.position.set(sx * 0.55, 1.72, -0.08); panel.rotation.z = sx * 0.06; g.add(panel);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.24), hairMat);
    back.position.set(0, 1.7, -0.48); g.add(back);
    for (let i = 0; i < 4; i++) {
      const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.1), hairMat);
      fringe.position.set(-0.36 + i * 0.24, 2.22, 0.5); fringe.rotation.x = 0.25; g.add(fringe);
    }
  } else if (hairStyle === "ponytail") {
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.05, 9), hairMat);
    tail.position.set(0.34, 1.95, -0.55); tail.rotation.z = 0.35; tail.rotation.x = 0.3; g.add(tail);
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M(0xe83a6a, 0.6));
    bow.scale.set(1.5, 0.7, 0.7); bow.position.set(0.18, 2.48, -0.32); g.add(bow);
    for (let i = 0; i < 4; i++) {
      const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.1), hairMat);
      fringe.position.set(-0.36 + i * 0.24, 2.28, 0.5); fringe.rotation.x = 0.3; g.add(fringe);
    }
  } else {
    for (let i = 0; i < 5; i++) {
      const fringe = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.48, 6), hairMat);
      fringe.position.set(-0.4 + i * 0.2, 2.28, 0.48); fringe.rotation.x = Math.PI + 0.25; g.add(fringe);
    }
  }
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.86, 0.52), M(jacket, 0.85));
  body.position.y = 0.96; g.add(body);
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.8, 0.06), M(0xf6f4ec, 0.8));
  shirt.position.set(0, 0.98, 0.28); g.add(shirt);
  const tieMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.05), M(tie, 0.6));
  tieMesh.position.set(0, 0.94, 0.33); g.add(tieMesh);
  if (skirt) {
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.66, 0.55, 14), M(0x4a5a7a, 0.9));
    sk.position.y = 0.42; g.add(sk);
  }
  const arms = [], legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.55, 1.3, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.27), M(jacket, 0.85));
    arm.position.y = -0.28; pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), M(skin, 0.55));
    hand.position.y = -0.66; pivot.add(hand);
    pivot.rotation.z = sx * 0.13; g.add(pivot); arms.push(pivot);
    const lp = new THREE.Group(); lp.position.set(sx * 0.21, 0.56, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.52, 0.34), M(skirt ? skin : 0x4a5468, 0.9));
    leg.position.y = -0.26; lp.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.15, 0.52), M(0x24242e, 0.55));
    shoe.position.set(0, -0.48, 0.07); lp.add(shoe);
    g.add(lp); legs.push(lp);
  }
  return {group: g, face, faces, arms, legs, head};
}

function buildWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2a3040);
  const camera = new THREE.PerspectiveCamera(50, 720 / 1280, 0.1, 120);
  scene.add(new THREE.HemisphereLight(0xfff2dc, 0x5a5a72, 1.35));
  const sun = new THREE.DirectionalLight(0xffe8c0, 2.4); sun.position.set(8, 10, 6); scene.add(sun);
  const lockerLight = new THREE.PointLight(0x7dffc8, 0, 9); lockerLight.position.set(2.2, 2.0, -4.4); scene.add(lockerLight);
  const add = (parent, geo, mat, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  };
  // ruang kelas: lantai, dinding belakang + samping
  add(scene, new THREE.BoxGeometry(14, 0.2, 15), M(0xb89878, 0.95), 0, -0.1, -0.5);
  for (let i = 0; i < 8; i++)
    add(scene, new THREE.BoxGeometry(14, 0.03, 0.09), M(0x9a7c5c, 1), 0, 0.015, -6 + i * 1.8);
  add(scene, new THREE.BoxGeometry(14, 7, 0.3), M(0xe8dfca, 0.95), 0, 3.5, -6.2);
  add(scene, new THREE.BoxGeometry(0.3, 7, 15), M(0xdfd2b8, 0.95), -6.8, 3.5, -0.5);
  add(scene, new THREE.BoxGeometry(0.3, 7, 15), M(0xdfd2b8, 0.95), 6.8, 3.5, -0.5);
  add(scene, new THREE.BoxGeometry(14, 1.1, 0.34), M(0x3a7a6a, 0.9), 0, 0.55, -6.18);
  // papan tulis + tulisan kapur
  const boardTex = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = "#1e4a3a"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 5;
    x.font = "bold 74px sans-serif"; x.fillStyle = "rgba(255,255,255,0.92)";
    x.fillText("KELAS 9B", 60, 120);
    x.font = "52px sans-serif"; x.fillStyle = "rgba(255,255,200,0.85)";
    x.fillText("Jadwal piket: Senin - Jumat", 60, 220);
    x.fillText("Dilarang membuka loker", 60, 310);
    x.fillStyle = "rgba(255,150,150,0.95)"; x.font = "bold 64px sans-serif";
    x.fillText("TANPA IZIN!", 60, 410);
    x.strokeRect(40, 40, w - 80, h - 80);
  });
  add(scene, new THREE.BoxGeometry(5.0, 2.6, 0.14), M(0x6a4a2e, 0.9), -3.3, 3.15, -6.0);
  const board = add(scene, new THREE.PlaneGeometry(4.7, 2.35),
    new THREE.MeshStandardMaterial({map: boardTex, roughness: 0.9}), -3.3, 3.15, -5.92);
  // poster + jam dinding
  const posterTex = canvasTex(512, 700, (x, w, h) => {
    x.fillStyle = "#f2e8d8"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#c22e2e"; x.fillRect(0, 0, w, 150);
    x.fillStyle = "#fff"; x.font = "bold 72px sans-serif"; x.textAlign = "center";
    x.fillText("TATA", w / 2, 70); x.fillText("TERTIB", w / 2, 140);
    x.fillStyle = "#2a2a3a"; x.font = "44px sans-serif";
    x.fillText("Datang tepat waktu", w / 2, 280);
    x.fillText("Jaga kebersihan", w / 2, 370);
    x.fillText("Hormati teman", w / 2, 460);
    x.fillStyle = "#c22e2e"; x.font = "bold 52px sans-serif";
    x.fillText("LOKER 13", w / 2, 580);
    x.fillText("JANGAN DIBUKA", w / 2, 650);
  });
  add(scene, new THREE.PlaneGeometry(1.7, 2.3),
    new THREE.MeshStandardMaterial({map: posterTex, roughness: 0.9}), 5.6, 3.3, -6.02);
  const clockTex = canvasTex(256, 256, (x) => {
    x.fillStyle = "#fff"; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill();
    x.strokeStyle = "#2a2a3a"; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 114, 0, 7); x.stroke();
    x.lineWidth = 12; x.lineCap = "round";
    x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 52); x.stroke();
    x.lineWidth = 16; x.beginPath(); x.moveTo(128, 128); x.lineTo(84, 156); x.stroke();
    x.fillStyle = "#c22e2e"; x.beginPath(); x.arc(128, 128, 12, 0, 7); x.fill();
  });
  add(scene, new THREE.CylinderGeometry(0.52, 0.52, 0.1, 24), M(0x2a2a3a, 0.6), 0.6, 4.9, -6.0).rotation.x = Math.PI / 2;
  add(scene, new THREE.CircleGeometry(0.47, 24),
    new THREE.MeshBasicMaterial({map: clockTex, transparent: true}), 0.6, 4.9, -5.93);
  // jendela kanan bercahaya sore
  for (let i = 0; i < 3; i++) {
    const win = add(scene, new THREE.PlaneGeometry(2.2, 2.6),
      new THREE.MeshBasicMaterial({color: 0xffd9a0}), 6.62, 3.6, -4 + i * 3.2);
    win.rotation.y = -Math.PI / 2;
    const frame = add(scene, new THREE.BoxGeometry(0.1, 2.8, 2.4), M(0x7a5c3a, 0.9), 6.68, 3.6, -4 + i * 3.2);
    frame.material = M(0x7a5c3a, 0.9, {transparent: true, opacity: 0.0});
    add(scene, new THREE.BoxGeometry(0.08, 2.6, 0.1), M(0x7a5c3a, 0.9), 6.6, 3.6, -4 + i * 3.2);
    add(scene, new THREE.BoxGeometry(0.08, 0.1, 2.2), M(0x7a5c3a, 0.9), 6.6, 3.6, -4 + i * 3.2);
  }
  // loker berderet, nomor 13 di tengah
  const lockerRow = new THREE.Group(); scene.add(lockerRow);
  const numTex = (n, hot) => canvasTex(256, 256, (x) => {
    x.fillStyle = hot ? "#8a2a2a" : "#5a6a7a"; x.fillRect(0, 0, 256, 256);
    x.fillStyle = "#fff"; x.font = "bold 130px sans-serif"; x.textAlign = "center";
    x.fillText(n, 128, 168);
  });
  const makeLocker = (x, n, hot) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, -5.62); lockerRow.add(grp);
    add(grp, new THREE.BoxGeometry(1.05, 3.3, 0.62), M(hot ? 0x7a4a4a : 0x6a7a8a, 0.55), 0, 1.65, 0);
    const doorPivot = new THREE.Group(); doorPivot.position.set(-0.5, 1.65, 0.33); grp.add(doorPivot);
    const door = add(doorPivot, new THREE.BoxGeometry(1.0, 3.16, 0.08), M(hot ? 0x9a3a3a : 0x7d8fa3, 0.5), 0.5, 0, 0);
    const plate = add(doorPivot, new THREE.PlaneGeometry(0.62, 0.62),
      new THREE.MeshStandardMaterial({map: numTex(n, hot), roughness: 0.6}), 0.5, 0.95, 0.055);
    for (let i = 0; i < 4; i++)
      add(doorPivot, new THREE.BoxGeometry(0.6, 0.07, 0.04), M(0x3a3f4a, 0.6), 0.5, 0.35 - i * 0.18, 0.05);
    add(doorPivot, new THREE.BoxGeometry(0.1, 0.34, 0.1), M(0xc8ccd4, 0.35), 0.88, -0.35, 0.09);
    // isi gelap di balik pintu
    add(grp, new THREE.PlaneGeometry(0.92, 3.0), new THREE.MeshBasicMaterial({color: 0x0a1410}), 0, 1.65, 0.2);
    return {grp, doorPivot};
  };
  makeLocker(0.95, "12", false);
  const loker13 = makeLocker(2.15, "13", true);
  makeLocker(3.35, "14", false);
  makeLocker(4.55, "15", false);
  // rantai + gembok loker 13
  const chain = new THREE.Group(); chain.position.set(2.15, 1.65, -5.22); scene.add(chain);
  for (let i = 0; i < 9; i++) {
    const link = add(chain, new THREE.TorusGeometry(0.11, 0.035, 6, 12), M(0x9aa2ae, 0.35),
      -0.55 + i * 0.14, 0.55 - i * 0.13, 0);
    link.rotation.y = i % 2 ? Math.PI / 2 : 0.3;
  }
  for (let i = 0; i < 9; i++) {
    const link = add(chain, new THREE.TorusGeometry(0.11, 0.035, 6, 12), M(0x8a929e, 0.35),
      -0.55 + i * 0.14, -0.55 + i * 0.13, 0.02);
    link.rotation.y = i % 2 ? 0.3 : Math.PI / 2;
  }
  const padlock = new THREE.Group(); padlock.position.set(0, 0, 0.1); chain.add(padlock);
  add(padlock, new THREE.BoxGeometry(0.34, 0.4, 0.16), M(0xd8a82a, 0.35), 0, -0.1, 0);
  add(padlock, new THREE.TorusGeometry(0.15, 0.045, 6, 14, Math.PI), M(0xb8bec8, 0.3), 0, 0.12, 0);
  // meja + kursi dua sisi, lorong tengah kosong (anti-tembus)
  const desks = [];
  const deskAt = (x, z) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); scene.add(grp);
    add(grp, new THREE.BoxGeometry(1.75, 0.12, 0.95), M(0xc8a878, 0.85), 0, 0.98, 0);
    add(grp, new THREE.BoxGeometry(1.6, 0.5, 0.8), M(0xa8865e, 0.9), 0, 0.68, 0);
    for (const sx of [-0.78, 0.78]) for (const sz of [-0.38, 0.38])
      add(grp, new THREE.BoxGeometry(0.09, 0.95, 0.09), M(0x6a6a76, 0.5), sx, 0.48, sz);
    const book = add(grp, new THREE.BoxGeometry(0.5, 0.07, 0.36), M([0xc22e2e, 0x2a6ad8, 0x3aa855][Math.abs(Math.round(x + z)) % 3], 0.8), -0.35, 1.08, 0.05, 0.3);
    add(grp, new THREE.BoxGeometry(0.42, 0.05, 0.3), M(0xf6f2e4, 0.9), 0.42, 1.07, -0.08, -0.2);
    const chair = new THREE.Group(); chair.position.set(0, 0, 0.85); grp.add(chair);
    add(chair, new THREE.BoxGeometry(0.85, 0.1, 0.8), M(0xb89868, 0.9), 0, 0.55, 0);
    add(chair, new THREE.BoxGeometry(0.85, 0.85, 0.1), M(0xb89868, 0.9), 0, 1.05, 0.38);
    for (const sx of [-0.36, 0.36]) for (const sz of [-0.32, 0.32])
      add(chair, new THREE.BoxGeometry(0.08, 0.55, 0.08), M(0x6a6a76, 0.5), sx, 0.28, sz);
    desks.push(grp); return grp;
  };
  for (const z of [-3.6, -1.2, 1.0]) { deskAt(-3.6, z); deskAt(3.6, z); }
  deskAt(-5.4, -2.1); deskAt(5.4, -2.1); deskAt(-5.4, 0.6); deskAt(5.4, 0.6);
  const thrownDesk = desks[3]; // meja kanan tengah yang digeser Bima
  // tas sekolah di lantai sisi lorong
  for (const [x, z, c] of [[-2.35, 2.6, 0xc22e2e], [2.4, 0.9, 0x2a6ad8], [-2.4, -2.2, 0x3aa855]]) {
    add(scene, new THREE.BoxGeometry(0.55, 0.75, 0.4), M(c, 0.85), x, 0.38, z, 0.4);
    add(scene, new THREE.BoxGeometry(0.45, 0.4, 0.14), M(0xf2e8d8, 0.85), x, 0.45, z + 0.24, 0.4);
  }
  // buku lemparan + kunci + foto
  const book = new THREE.Group(); scene.add(book);
  add(book, new THREE.BoxGeometry(0.55, 0.12, 0.42), M(0xc22e2e, 0.8), 0, 0, 0);
  add(book, new THREE.BoxGeometry(0.5, 0.08, 0.38), M(0xf6f2e4, 0.9), 0.02, 0.01, 0);
  const key = new THREE.Group(); scene.add(key);
  add(key, new THREE.TorusGeometry(0.13, 0.04, 6, 14), M(0xd8a82a, 0.3), 0, 0.14, 0);
  add(key, new THREE.BoxGeometry(0.07, 0.34, 0.05), M(0xd8a82a, 0.3), 0, -0.12, 0);
  add(key, new THREE.BoxGeometry(0.16, 0.07, 0.05), M(0xd8a82a, 0.3), 0.06, -0.24, 0);
  const photoTex = canvasTex(512, 640, (x, w, h) => {
    x.fillStyle = "#e8e2d2"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#7a9ab8"; x.fillRect(30, 30, w - 60, h - 170);
    x.fillStyle = "#2e4a3a"; x.fillRect(30, h - 320, w - 60, 180);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const cx = 80 + i * 72, cy = 190 + r * 105;
      const hot = r === 1 && i === 2;
      x.fillStyle = hot ? "#ffd9a0" : "#e8c8a8";
      x.beginPath(); x.arc(cx, cy, 30, 0, 7); x.fill();
      x.fillStyle = hot ? "#14141c" : "#3a3a4a";
      x.beginPath(); x.arc(cx, cy - 12, 30, Math.PI, 0); x.fill();
      x.fillStyle = hot ? "#c22e2e" : "#4a5a7a";
      x.fillRect(cx - 30, cy + 28, 60, 52);
      if (hot) { x.strokeStyle = "#ffe600"; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy + 18, 62, 0, 7); x.stroke(); }
    }
    x.fillStyle = "#2a2a3a"; x.font = "bold 58px sans-serif"; x.textAlign = "center";
    x.fillText("KELAS 9B - 2017", w / 2, h - 62);
  });
  const photo = add(scene, new THREE.PlaneGeometry(1.18, 1.48),
    new THREE.MeshBasicMaterial({map: photoTex, side: THREE.DoubleSide}), 2.15, 1.9, -5.3);
  photo.visible = false;
  // partikel debu cahaya
  const dustPos = new Float32Array(120 * 3); const dustBase = [];
  let seed = 13; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 120; i++) {
    const b = [(rnd() - 0.5) * 11, 0.4 + rnd() * 4.4, -5.5 + rnd() * 10];
    dustBase.push(b); dustPos.set(b, i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffe8b8, size: 0.07, transparent: true, opacity: 0.7, depthWrite: false}));
  scene.add(dust);
  // karakter utama
  const arka = makeStudent({skin: 0xf2c49b, hair: 0x14141c, hairStyle: "fringe", jacket: 0x2a3a6a, tie: 0x2a3a6a});
  const sinta = makeStudent({skin: 0xf6d2ae, hair: 0x5a3620, hairStyle: "ponytail", jacket: 0xf0ece2, tie: 0xc22e5a, skirt: true});
  const bima = makeStudent({skin: 0xc98a5e, hair: 0xf2781e, hairStyle: "spike", jacket: 0x24242e, tie: 0xf2c13a, scale: 1.06});
  const rian = makeStudent({skin: 0xf6e2cc, hair: 0xc9ced8, hairStyle: "long", jacket: 0x5e2432, tie: 0x8a94a8});
  for (const c of [arka, sinta, bima, rian]) scene.add(c.group);
  // teman sekelas latar di sisi ruangan (tidak masuk lorong)
  const extras = [
    {skin: 0xe8b88a, hair: 0x2a2a3a, hairStyle: "fringe", jacket: 0xf0ece2, tie: 0x2a3a6a, x: -5.5, z: 2.4},
    {skin: 0xf2c49b, hair: 0x7a4a2a, hairStyle: "ponytail", jacket: 0xf0ece2, tie: 0xc22e5a, skirt: true, x: 5.5, z: 2.2},
    {skin: 0xb87a52, hair: 0x14141c, hairStyle: "fringe", jacket: 0xf0ece2, tie: 0x2a3a6a, x: -5.6, z: -3.9},
    {skin: 0xf6d2ae, hair: 0x3a3a4a, hairStyle: "long", jacket: 0xf0ece2, tie: 0xc22e5a, skirt: true, x: 5.6, z: -4.0},
  ].map((d) => {
    const c = makeStudent({...d, scale: 0.94});
    c.group.position.set(d.x, 0, d.z); scene.add(c.group); return c;
  });
  return {scene, camera, arka, sinta, bima, rian, extras, loker13, chain, book, key, photo,
    thrownDesk, lockerLight, dust, dustBase};
}

const CAPTIONS = words.map((w) => ({
  text: " " + w.text, startMs: w.startMs, endMs: w.endMs, timestampMs: w.startMs, confidence: 1,
}));
const speakerAt = (t) => lines.find((l) => t >= l.start && t <= l.start + l.dur + 0.25) || null;

export const LokerNomor13 = () => {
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
      new BloomEffect({intensity: 0.45, luminanceThreshold: 0.5, luminanceSmoothing: 0.25, mipmapBlur: true}),
      new VignetteEffect({offset: 0.3, darkness: 0.5}),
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
    const sp = speakerAt(t);
    const setFace = (ch, name, kind) => {
      let k = kind;
      if (sp && sp.who === name && kind !== "shock" && kind !== "angry")
        k = Math.sin(t * 17) > -0.2 ? "talk" : "normal";
      if (ch.face.material.map !== ch.faces[k]) { ch.face.material.map = ch.faces[k]; ch.face.material.needsUpdate = true; }
    };
    const place = (ch, pts, rotPts, walkRanges) => {
      const [x, z] = path(t, pts);
      const walking = walkRanges.some(([a, b]) => t > a && t < b);
      const ph = t * (walking ? 9.5 : 2.6);
      ch.group.position.set(x, Math.abs(Math.sin(ph)) * (walking ? 0.09 : 0.025), z);
      ch.group.rotation.y = path(t, rotPts)[0];
      ch.legs[0].rotation.x = Math.sin(ph) * (walking ? 0.75 : 0.05);
      ch.legs[1].rotation.x = -Math.sin(ph) * (walking ? 0.75 : 0.05);
      return walking;
    };
    // Arka: lorong tengah -> depan loker (berhenti z=-4.15, loker depan z=-5.25)
    const arkaWalk = place(e.arka,
      [[0, -0.2, 3.1], [6, 0.15, 1.7], [12, 0.3, 0.9], [28, 0.45, 0.2], [38, 0.7, -1.1],
       [44, 1.0, -2.2], [52, 1.35, -3.1], [56, 1.7, -3.85], [60, 1.95, -4.15], [84, 1.95, -4.15]],
      [[0, 0.25], [12, 0.5], [28, 0.65], [44, 0.35], [56, 0.12], [66, -0.3], [84, -0.35]],
      [[0, 6], [38, 44], [52, 60]]);
    e.arka.arms[0].rotation.x = t > 60 && t < 66 ? -1.9 : t > 66 ? -0.9 + Math.sin(t * 3) * 0.12 : Math.sin(t * 2.6) * 0.16;
    e.arka.arms[1].rotation.x = t > 54 && t < 57 ? -1.2 : t > 60 && t < 66 ? -1.9 : -Math.sin(t * 2.6) * 0.16;
    e.arka.group.rotation.x = (t > 54.5 && t < 56.5) ? 0.38 : t > 44 && t < 47 ? -0.08 : 0.02;
    setFace(e.arka, "Arka", t < 12 ? "sad" : t < 28 ? "normal" : t < 33 ? "shock"
      : t < 44 ? "angry" : t < 52 ? "shock" : t < 64 ? "normal" : "shock");
    // Sinta kiri lorong
    place(e.sinta,
      [[0, -1.55, 1.2], [12, -1.85, 0.2], [33, -1.8, -0.9], [47, -1.5, -1.7], [58, -1.35, -2.5], [84, -1.35, -2.5]],
      [[0, 0.55], [33, 0.7], [58, 0.85], [84, 0.85]],
      [[6, 12], [44, 47], [55, 58]]);
    e.sinta.arms[0].rotation.x = t > 47 && t < 52 ? -2.4 : t > 58 && t < 64 ? -1.7 : -0.35;
    e.sinta.arms[1].rotation.x = t > 47 && t < 52 ? -2.4 : -0.35;
    setFace(e.sinta, "Sinta", t < 28 ? "sad" : t < 47 ? "shock" : t < 58 ? "angry" : "shock");
    // Bima kanan lorong, maju mengancam, lempar buku 46.8
    place(e.bima,
      [[0, 1.6, -0.4], [12, 1.5, -1.2], [33, 1.35, -1.9], [38, 1.15, -2.45], [46, 1.15, -2.45],
       [52, 0.6, -1.8], [64, 0.55, -2.2], [84, 0.55, -2.2]],
      [[0, -0.55], [33, -0.35], [46, -0.9], [64, 0.25], [84, 0.25]],
      [[6, 12], [33, 38], [60, 64]]);
    const throwP = smooth(t, 46.2, 46.9);
    e.bima.arms[1].rotation.x = t > 33 && t < 46 ? -1.5 + Math.sin(t * 4) * 0.14
      : t >= 46 && t < 48 ? -2.8 + throwP * 3.4 : t > 64 ? -0.5 : -0.3;
    e.bima.arms[0].rotation.x = t > 12 && t < 18 ? -1.8 : t > 33 && t < 44 ? -1.15 : -0.3;
    e.bima.group.rotation.x = t > 33 && t < 46 ? 0.13 : 0.02;
    setFace(e.bima, "Bima", t < 52 ? "angry" : t < 64 ? "normal" : "shock");
    // Rian kiri belakang, tangkap buku 49.8
    place(e.rian,
      [[0, -1.6, -3.0], [28, -1.5, -2.9], [47, -1.35, -2.75], [52, -0.9, -3.1], [60, -0.75, -3.5], [84, -0.75, -3.5]],
      [[0, 0.6], [47, 0.95], [64, 0.8], [84, 0.8]],
      [[44, 47]]);
    e.rian.arms[0].rotation.x = t > 48.6 && t < 55 ? -2.15 : -0.32;
    e.rian.arms[1].rotation.x = t > 48.6 && t < 55 ? -2.15 : t > 22 && t < 28 ? -1.3 : -0.32;
    setFace(e.rian, "Rian", t < 44 ? "normal" : t < 52 ? "angry" : t < 64 ? "normal" : "shock");
    // teman latar bergoyang + kaget
    e.extras.forEach((c, i) => {
      c.group.position.y = Math.abs(Math.sin(t * 2.4 + i * 1.7)) * 0.03
        + pulse(t, 46.8, 47.2, 48.4) * 0.22;
      c.group.rotation.y = (i % 2 ? -0.5 : 0.5) + Math.sin(t * 0.8 + i) * 0.14;
      c.arms[0].rotation.x = t > 46.8 && t < 50 ? -2.5 : -0.3;
      c.arms[1].rotation.x = t > 46.8 && t < 50 ? -2.5 : -0.3;
      setFace(c, "x", t > 28 && t < 33 || t > 44 && t < 52 || t > 63 ? "shock" : "normal");
    });
    // loker bergetar saat ketukan + suara
    const knock = pulse(t, 28.8, 29.2, 32.4) + pulse(t, 44.0, 44.4, 46.2) + pulse(t, 73.8, 74.3, 77);
    e.loker13.grp.position.x = 2.15 + Math.sin(frame * 2.9) * 0.035 * knock;
    e.loker13.grp.rotation.z = Math.sin(frame * 2.3) * 0.012 * knock;
    // rantai jatuh 62.6, pintu membuka 63.2
    const chainFall = smooth(t, 62.4, 63.4);
    e.chain.position.set(2.15 + chainFall * 0.85, 1.65 - chainFall * 1.5, -5.22 + chainFall * 0.55);
    e.chain.rotation.z = chainFall * 1.25;
    e.chain.rotation.x = chainFall * 1.35;
    e.loker13.doorPivot.rotation.y = -smooth(t, 63.2, 65.2) * 1.85;
    e.lockerLight.intensity = smooth(t, 63.2, 64.2) * (5 + Math.sin(t * 5) * 1.5)
      + knock * 5;
    // buku: di tangan Bima -> meluncur slow-mo -> ditangkap Rian
    if (t < 46.9) {
      e.book.visible = t > 44.5;
      e.book.position.set(0.62, 2.05, -2.55); e.book.rotation.set(0.4, 0.5, 0.3);
    } else if (t < 49.8) {
      const p = smooth(t, 46.9, 49.8);
      e.book.visible = true;
      e.book.position.set(0.62 + (-0.85 - 0.62) * p,
        2.05 + Math.sin(p * Math.PI) * 0.85 - p * 0.05,
        -2.55 + (-2.6 + 2.55) * p);
      e.book.rotation.set(p * 9, p * 5, p * 7);
    } else {
      e.book.visible = t < 56;
      e.book.position.set(-0.85, 2.0, -2.6); e.book.rotation.set(0.2, 0.85, 0.1);
    }
    // meja kanan bergeser BRAKK 46.8 (tetap di sisi kanan, tidak masuk lorong)
    const deskShift = smooth(t, 46.8, 47.4);
    e.thrownDesk.position.set(3.6 + deskShift * 0.45, 0, -0.8 + deskShift * 0.3);
    e.thrownDesk.rotation.y = deskShift * 0.16;
    // kunci jatuh dari ventilasi loker 54.3, diambil Arka
    if (t < 54.3) { e.key.visible = false; }
    else if (t < 55.1) {
      const p = (t - 54.3) / 0.8;
      e.key.visible = true;
      e.key.position.set(2.15, 2.35 - p * p * 2.2, -5.05 + p * 0.55);
      e.key.rotation.z = p * 5;
    } else if (t < 62.4) {
      e.key.visible = true;
      const lift = smooth(t, 55.6, 56.6);
      e.key.position.set(2.15 - lift * 0.25, 0.16 + lift * 1.55, -4.5 + lift * 0.3);
      e.key.rotation.z = 1.4 - lift * 1.1;
    } else { e.key.visible = false; }
    // foto melayang keluar 63.8
    const photoP = smooth(t, 63.8, 66.5);
    e.photo.visible = t > 63.8;
    e.photo.position.set(2.15 - photoP * 0.7, 1.95 + photoP * 0.45 + Math.sin(t * 2.2) * 0.05,
      -5.25 + photoP * 1.05);
    e.photo.rotation.y = Math.sin(t * 1.6) * 0.16;
    e.photo.rotation.z = Math.sin(t * 1.9) * 0.05;
    // debu
    const pos = e.dust.geometry.attributes.position;
    for (let i = 0; i < e.dustBase.length; i++) {
      const [x, y, z] = e.dustBase[i];
      pos.setXYZ(i, x + Math.sin(t * 0.35 + i * 1.4) * 0.35, y + Math.sin(t * 0.5 + i) * 0.18, z);
    }
    pos.needsUpdate = true;
    // kamera: shot list close-up dramatis, selalu di ruang depan kelas
    const shots = [
      [0, 0, 2.9, 11.5, 0.6, 1.7, -1.0],
      [6, -3.2, 2.6, 8.5, -0.7, 1.7, 0],
      [12, 3.6, 2.6, 7.8, 0.9, 1.75, -1.2],
      [18.2, -2.6, 2.5, 7.6, 0.4, 1.8, -0.2],
      [22.8, 0.9, 2.7, 4.2, -1.35, 1.8, -2.85],
      [28.6, 0.2, 3.0, 10.5, 1.0, 1.8, -3.0],
      [33.4, 3.4, 2.6, 7.2, 0.8, 1.8, -2.0],
      [38.6, -2.8, 2.6, 7.4, 0.7, 1.8, -1.3],
      [44.2, 0.4, 3.0, 9.6, 1.6, 1.9, -3.8],
      [46.8, 0, 3.2, 11.0, 0, 1.8, -2.2],
      [50.4, 0.9, 2.7, 4.2, -1.2, 1.85, -2.8],
      [55.2, 4.0, 2.7, 7.0, 1.8, 1.5, -3.9],
      [58.6, -3.2, 2.6, 7.6, -0.5, 1.75, -2.4],
      [63.2, 0.2, 3.0, 10.2, 1.4, 1.85, -3.8],
      [68.4, 3.9, 2.7, 6.8, 1.7, 1.9, -4.0],
      [74, 0, 3.1, 11.0, 0.7, 1.8, -3.0],
      [79, 0, 3.2, 11.8, 0.5, 1.75, -2.8],
    ];
    let cur = shots[0], nxt = null;
    for (let i = 0; i < shots.length; i++) if (t >= shots[i][0]) { cur = shots[i]; nxt = shots[i + 1] || null; }
    let cam = cur.slice(1);
    cam[0] += Math.sin(t * 0.45) * 0.16; cam[1] += Math.sin(t * 0.6) * 0.07;
    if (nxt && t > nxt[0] - 0.55) {
      const p = smooth(t, nxt[0] - 0.55, nxt[0]);
      cam = cam.map((v, i) => v + (nxt[i + 1] - v) * p);
    }
    const shake = (pulse(t, 28.9, 29.3, 30.2) + pulse(t, 46.8, 47.1, 47.9)
      + pulse(t, 63.2, 63.6, 64.6)) * 0.05 * Math.sin(frame * 2.8);
    e.camera.position.set(cam[0] + shake, cam[1] + shake * 0.6, cam[2]);
    e.camera.lookAt(cam[3], cam[4], cam[5]);
    s.composer.render();
  }, [frame, fps, ready, t]);

  const sp = speakerAt(t);
  const titleO = interpolate(t, [0.3, 1.0, 4.6, 5.6], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const endO = interpolate(t, [79.6, 80.6, 83.6, 84], [0, 1, 1, 0.97], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const sfx = t >= 29.0 && t < 32.2 ? "TOK... TOK... TOK..."
    : t >= 46.8 && t < 47.6 ? "BRAKK!!"
    : t >= 47.6 && t < 49.7 ? "WUUUUSH"
    : t >= 49.8 && t < 51.2 ? "GREP."
    : t >= 54.3 && t < 55.4 ? "KLING!"
    : t >= 62.6 && t < 63.8 ? "KLIK..." : null;
  const nameColor = {Arka: "#3a7bd8", Sinta: "#e83a6a", Bima: "#f2781e", Rian: "#8a94a8", "Suara dari loker": "#2ee6a8"};

  return (
    <AbsoluteFill style={{backgroundColor: "#2a3040", fontFamily: "sans-serif"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      <Audio src={staticFile("audio.mp3")} />
      <div style={{position: "absolute", top: 92, left: 26, right: 26, textAlign: "center", opacity: titleO,
        color: "#ffffff", fontSize: 92, fontWeight: 900, lineHeight: 1.05,
        textShadow: "0 5px 0 #8a2a2a, 0 12px 36px rgba(0,0,0,0.7)"}}>
        LOKER<br />NOMOR 13
      </div>
      {sfx && (
        <div style={{position: "absolute", top: 268, left: 30, right: 30, textAlign: "center",
          color: "#ffffff", fontSize: sfx.length > 10 ? 64 : 96, fontWeight: 900, letterSpacing: 1,
          WebkitTextStroke: "3px #c22e2e", textShadow: "0 6px 0 #7a1616, 0 12px 34px rgba(0,0,0,0.65)",
          transform: "rotate(-3deg)"}}>
          {sfx}
        </div>
      )}
      {sp && (
        <div style={{position: "absolute", bottom: 338, left: 0, right: 0, textAlign: "center"}}>
          <span style={{backgroundColor: nameColor[sp.who] || "#333", color: "#fff", fontSize: 34,
            fontWeight: 800, padding: "6px 26px", borderRadius: 999,
            boxShadow: "0 4px 18px rgba(0,0,0,0.5)"}}>{sp.who}</span>
        </div>
      )}
      <div style={{position: "absolute", bottom: 228, left: 34, right: 34}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={52} activeColor="#ffe600" />
      </div>
      <div style={{position: "absolute", top: 430, left: 30, right: 30, textAlign: "center", opacity: endO,
        color: "#ffe600", fontSize: 70, fontWeight: 900, letterSpacing: 1,
        textShadow: "0 6px 0 #8a2a2a, 0 14px 40px rgba(0,0,0,0.8)"}}>
        BERSAMBUNG...
      </div>
    </AbsoluteFill>
  );
};
