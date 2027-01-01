import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {Reflector} from "three/examples/jsm/objects/Reflector.js";
import {
  BloomEffect, EffectComposer, EffectPass, RenderPass,
  ToneMappingEffect, ToneMappingMode, VignetteEffect,
} from "postprocessing";

// ---------- procedural canvas textures ----------
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const woodTex = () => canvasTex(512, 512, (g, w, h) => {
  seed = 11;
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const y = (r * h) / rows, rh = h / rows;
    const tone = 0.82 + rnd() * 0.36;
    g.fillStyle = `rgb(${Math.round(122 * tone)},${Math.round(79 * tone)},${Math.round(44 * tone)})`;
    g.fillRect(0, y, w, rh);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(${60 + rnd() * 60},${34 + rnd() * 34},16,${0.12 + rnd() * 0.22})`;
      g.lineWidth = 1 + rnd() * 1.6;
      g.beginPath();
      const gy = y + rnd() * rh;
      g.moveTo(0, gy);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, gy + Math.sin(x * 0.02 + r) * 2.4 + (rnd() - 0.5) * 2);
      g.stroke();
    }
    g.fillStyle = "rgba(28,16,8,0.85)";
    g.fillRect(0, y + rh - 2.5, w, 2.5);
    g.fillStyle = "rgba(255,214,160,0.16)";
    g.fillRect(0, y, w, 2);
    const seam = rnd() * w;
    g.fillStyle = "rgba(28,16,8,0.7)";
    g.fillRect(seam, y, 2.5, rh);
  }
});
const deckTex = () => canvasTex(512, 512, (g, w, h) => {
  seed = 23;
  const cols = 8;
  for (let cI = 0; cI < cols; cI++) {
    const x = (cI * w) / cols, cw = w / cols;
    const tone = 0.85 + rnd() * 0.3;
    g.fillStyle = `rgb(${Math.round(158 * tone)},${Math.round(116 * tone)},${Math.round(72 * tone)})`;
    g.fillRect(x, 0, cw, h);
    for (let i = 0; i < 30; i++) {
      g.strokeStyle = `rgba(90,58,28,${0.1 + rnd() * 0.2})`;
      g.beginPath();
      const gx = x + rnd() * cw;
      g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 6, h); g.stroke();
    }
    g.fillStyle = "rgba(40,24,12,0.8)"; g.fillRect(x + cw - 2.5, 0, 2.5, h);
  }
});
const sailTex = () => canvasTex(512, 512, (g, w, h) => {
  seed = 37;
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#f4ead2"); grad.addColorStop(1, "#e3d3ae");
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(150,128,92,${rnd() * 0.08})`;
    g.fillRect(rnd() * w, rnd() * h, 2.2, 2.2);
  }
  g.strokeStyle = "rgba(128,102,66,0.8)"; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, (i * h) / 6); g.lineTo(w, (i * h) / 6); g.stroke(); }
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo((i * w) / 4, 0); g.lineTo((i * w) / 4, h); g.stroke(); }
});
const foamTex = () => canvasTex(256, 256, (g, w, h) => {
  seed = 53;
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * w, y = rnd() * h;
    const d = Math.abs(x - w / 2) / (w / 2);
    const a = Math.max(0, (1 - d * 0.82) * (0.4 + rnd() * 0.6)) * (1 - y / h * 0.4);
    g.fillStyle = `rgba(255,252,244,${a})`;
    g.beginPath(); g.arc(x, y, 1.5 + rnd() * 8, 0, 7); g.fill();
  }
});
const cloudTex = () => canvasTex(256, 128, (g, w, h) => {
  seed = 71;
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 42; i++) {
    const x = w * 0.5 + (rnd() - 0.5) * w * 0.78;
    const y = h * 0.55 + (rnd() - 0.5) * h * 0.42;
    const r = 14 + rnd() * 34;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
});


// procedural noise roughness map (grayscale, nilai = kekasaran permukaan)
const roughnessTex = (base = 165, spread = 70, sd = 91) => canvasTex(256, 256, (g, w, h) => {
  seed = sd;
  g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 42;
    const v = Math.max(40, Math.min(250, base + (rnd() - 0.5) * 2 * spread));
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${v},${v},${v},0.55)`);
    grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 1400; i++) {
    const v = Math.max(40, Math.min(250, base + (rnd() - 0.5) * 2 * spread));
    g.fillStyle = `rgba(${v},${v},${v},0.5)`;
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
});
// baked ambient occlusion: gelap di bawah (dekat air/dek), terang di atas
const aoTex = () => canvasTex(128, 256, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.55, "#c9c9c9");
  grad.addColorStop(0.85, "#6f6f6f"); grad.addColorStop(1, "#4a4a4a");
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  seed = 113;
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`;
    g.beginPath(); g.arc(rnd() * w, h * 0.5 + rnd() * h * 0.5, 3 + rnd() * 14, 0, 7); g.fill();
  }
});
// fresnel rim + subsurface scattering pendekatan (translucency layar tembus cahaya)
function addRimSSS(mat, rimColor, rimStrength, sssColor = null, sssStrength = 0) {
  // checklist anti-bug: onBeforeCompile wajib customProgramCacheKey unik,
  // kalau tidak Three.js bisa memakai program cache tanpa injeksi shader
  mat.customProgramCacheKey = () => `rimsss-${rimColor}-${rimStrength}-${sssStrength}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = {value: new THREE.Color(rimColor)};
    shader.uniforms.uRimStrength = {value: rimStrength};
    shader.uniforms.uSSSColor = {value: new THREE.Color(sssColor ?? rimColor)};
    shader.uniforms.uSSSStrength = {value: sssStrength};
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform vec3 uRimColor; uniform float uRimStrength;
        uniform vec3 uSSSColor; uniform float uSSSStrength;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        {
          vec3 viewDir = normalize(vViewPosition);
          float fres = pow(1.0 - abs(dot(normalize(normal), viewDir)), 3.0);
          totalEmissiveRadiance += uRimColor * fres * uRimStrength;
          totalEmissiveRadiance += uSSSColor * (0.30 + 0.70 * fres) * uSSSStrength;
        }`);
  };
  return mat;
}

// ---------- variants ----------
const VARIANTS = {
  1: { // buritan golden hour, layar tembus matahari
    sky: ["#2c3e63", "#7d5a72", "#e08a52", "#ffc978"],
    sunDir: new THREE.Vector3(0.12, 0.16, -1).normalize(),
    sunColor: 0xffb36b, sunI: 3.4, hemiSky: 0x8fa3cc, hemiGround: 0x4a3a34, hemiI: 0.75,
    fog: 0xd99a6c, fogD: 0.011, oceanDeep: "#17384a", oceanShallow: "#2e6b7a",
    glint: "#ffd9a0", sailGlow: 0xffc98a, sailEmissive: 0.26, winGlow: 1.6,
    cam: [6.8, 3.6, 16.2], look: [0, 2.9, -0.4], bloom: 0.85, exposure: 1.12,
    cloudTint: 0xffd9b8, mountain: 0x4a4460,
  },
  2: { // samping siang biru jernih, detail PBR
    sky: ["#1d5fae", "#3f8fd2", "#8fc8ec", "#dff2fb"],
    sunDir: new THREE.Vector3(0.55, 0.85, 0.35).normalize(),
    sunColor: 0xfff2dc, sunI: 3.2, hemiSky: 0xbfe0f5, hemiGround: 0x3d5a5e, hemiI: 1.0,
    fog: 0xbfe0f0, fogD: 0.007, oceanDeep: "#0d4a66", oceanShallow: "#1f8aa5",
    glint: "#ffffff", sailGlow: 0xffffff, sailEmissive: 0.06, winGlow: 0.25,
    cam: [16.5, 4.4, 4.2], look: [0, 2.8, 0], bloom: 0.35, exposure: 1.05,
    cloudTint: 0xffffff, mountain: 0x3d6b74,
  },
  3: { // senja ungu-oranye, kabut tebal, jendela menyala
    sky: ["#191338", "#4a2a63", "#a04a6b", "#ff9a5c"],
    sunDir: new THREE.Vector3(-0.75, 0.13, -0.55).normalize(),
    sunColor: 0xff8a5c, sunI: 2.6, hemiSky: 0x6b5a9e, hemiGround: 0x2e2438, hemiI: 0.65,
    fog: 0x8a5a78, fogD: 0.02, oceanDeep: "#141f3d", oceanShallow: "#33477a",
    glint: "#ffb37a", sailGlow: 0xffa878, sailEmissive: 0.3, winGlow: 2.6,
    cam: [-8.6, 3.4, -15.2], look: [0, 2.9, 0.3], bloom: 1.05, exposure: 1.1,
    cloudTint: 0xe8a8b8, mountain: 0x33284e,
  },
};

function buildShip(V) {
  const ship = new THREE.Group();
  const wood = woodTex(); wood.repeat.set(3, 1);
  const hullRough = roughnessTex(150, 75, 91); hullRough.repeat.set(3, 1);
  const hullMat = addRimSSS(new THREE.MeshStandardMaterial({
    map: wood, roughness: 1.0, roughnessMap: hullRough, metalness: 0.04,
    bumpMap: wood, bumpScale: 0.6,
    aoMap: aoTex(), aoMapIntensity: 0.95,
  }), 0xff9a5c, 0.35);
  const darkWood = new THREE.MeshStandardMaterial({color: 0x4c2f1a, roughness: 0.7});
  const trimMat = new THREE.MeshStandardMaterial({color: 0x2e1c10, roughness: 0.55});

  // --- hull loft: bow at -z, stern at +z ---
  const L = 7.4, secs = 28, around = 14;
  const pos = [], uv = [], idx = [];
  const deckEdge = [];
  for (let i = 0; i <= secs; i++) {
    const t = i / secs * 2 - 1; // -1 bow .. 1 stern
    const z = t * L / 2;
    const taper = t > 0
      ? Math.sqrt(Math.max(0.3, 1 - Math.pow(t * 0.84, 2)))
      : Math.pow(Math.max(0.015, 1 - Math.pow(Math.abs(t), 2.4)), 0.45);
    const halfW = 1.18 * taper;
    const deckY = 1.5 + 0.42 * Math.pow(Math.max(0, t), 2) + 0.3 * Math.pow(Math.max(0, -t), 2.4);
    const keelY = -0.95 + 0.85 * Math.pow(Math.abs(t), 2.2);
    deckEdge.push({z, halfW, deckY});
    for (let j = 0; j <= around; j++) {
      const a = j / around * Math.PI; // 0 port deck .. PI starboard deck
      const x = -Math.cos(a) * halfW;
      const y = deckY - Math.sin(a) * (deckY - keelY) * (0.55 + 0.45 * Math.sin(a));
      pos.push(x, y, z);
      uv.push(i / secs * 3, j / around);
    }
  }
  for (let i = 0; i < secs; i++) for (let j = 0; j < around; j++) {
    const a = i * (around + 1) + j, b = a + around + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  hullGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  hullGeo.setIndex(idx);
  hullGeo.computeVertexNormals();
  ship.add(new THREE.Mesh(hullGeo, hullMat));

  // stern transom + name board
  const transom = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 0.12), hullMat);
  transom.position.set(0, 1.35, L / 2 - 0.32);
  transom.rotation.x = 0.1;
  ship.add(transom);
  const nameTex = canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = "#241407"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#d9a94f"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#f2cf8a"; g.font = "bold 52px Georgia, serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("TITIP RINDU", w / 2, h / 2 + 2);
  });
  const nameBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.3),
    new THREE.MeshStandardMaterial({map: nameTex, roughness: 0.5}),
  );
  nameBoard.position.set(0, 1.55, L / 2 - 0.12);
  nameBoard.rotation.x = 0.1;
  ship.add(nameBoard);

  // deck
  const deckShape = new THREE.Shape();
  deckEdge.forEach((p, i) => {
    if (i === 0) deckShape.moveTo(-p.halfW * 0.98, -p.z);
    else deckShape.lineTo(-p.halfW * 0.98, -p.z);
  });
  [...deckEdge].reverse().forEach((p) => deckShape.lineTo(p.halfW * 0.98, -p.z));
  const deckGeo = new THREE.ShapeGeometry(deckShape, 4);
  const deck = new THREE.Mesh(deckGeo, new THREE.MeshStandardMaterial({
    map: deckTex(), roughness: 1.0, roughnessMap: roughnessTex(195, 55, 97),
    aoMap: aoTex(), aoMapIntensity: 0.7,
  }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = 1.52;
  ship.add(deck);

  // bulwark rail tubes along deck edge
  for (const side of [-1, 1]) {
    const pts = deckEdge.map((p) => new THREE.Vector3(side * p.halfW * 0.99, p.deckY + 0.16, p.z));
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.045, 6),
      trimMat,
    );
    ship.add(rail);
    const pts2 = deckEdge.map((p) => new THREE.Vector3(side * p.halfW * 1.0, p.deckY - 0.12, p.z));
    ship.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 40, 0.035, 6),
      new THREE.MeshStandardMaterial({color: 0xd9a94f, roughness: 0.35, metalness: 0.55}),
    ));
  }
  // bowsprit
  const sprit = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 2.4, 8), darkWood);
  sprit.position.set(0, 1.75, -L / 2 - 0.75);
  sprit.rotation.x = Math.PI / 2 - 0.42;
  ship.add(sprit);

  // --- cabin (stern) with glowing windows ---
  const cabin = new THREE.Group();
  const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.05, 1.7), hullMat);
  cabinBody.position.y = 0.52;
  cabin.add(cabinBody);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 1.92), trimMat);
  roof.position.y = 1.1;
  cabin.add(roof);
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x2a1a08, emissive: 0xffb85c, emissiveIntensity: V.winGlow, roughness: 0.3,
  });
  for (let i = -1; i <= 1; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.42), winMat);
    win.position.set(i * 0.52, 0.58, 0.86);
    cabin.add(win);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.03), trimMat);
    fr.position.set(i * 0.52, 0.58, 0.845);
    cabin.add(fr);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 2; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.36), winMat);
    win.position.set(side * 0.835, 0.6, -0.4 + i * 0.8);
    win.rotation.y = side * Math.PI / 2;
    cabin.add(win);
  }
  cabin.position.set(0, 1.54, 2.35);
  ship.add(cabin);

  // deck props: barrels, crates, hatch, lanterns
  const barrelMat = new THREE.MeshStandardMaterial({map: wood, roughness: 0.75});
  const barrel = (x, z, s = 1) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.21 * s, 0.21 * s, 0.52 * s, 12), barrelMat);
    b.position.set(x, 1.52 + 0.26 * s, z);
    ship.add(b);
    for (const dy of [-0.16, 0.16]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.215 * s, 0.016, 6, 20), trimMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(x, b.position.y + dy * s, z);
      ship.add(hoop);
    }
  };
  barrel(-0.62, 0.9); barrel(0.58, 1.25, 0.9); barrel(-0.55, -1.9, 0.95);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), barrelMat);
  crate.position.set(0.5, 1.75, -0.7); crate.rotation.y = 0.4;
  ship.add(crate);
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.22, 1.3), darkWood);
  hatch.position.set(0, 1.63, -0.15);
  ship.add(hatch);
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0x331f08, emissive: 0xffc06a, emissiveIntensity: V.winGlow * 1.3,
  });
  for (const [x, y, z] of [[-0.8, 2.95, 3.1], [0.8, 2.95, 3.1], [0, 2.65, -3.55]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), trimMat);
    post.position.set(x, y - 0.35, z);
    ship.add(post);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), lanternMat);
    lamp.position.set(x, y, z);
    ship.add(lamp);
  }

  // --- masts, yards, sails, rigging ---
  const sailMaterial = addRimSSS(new THREE.MeshStandardMaterial({
    map: sailTex(), roughness: 1.0, roughnessMap: roughnessTex(215, 40, 103),
    side: THREE.DoubleSide,
    emissive: V.sailGlow, emissiveIntensity: V.sailEmissive,
  }), 0xffb37a, 0.5, V.sailGlow, 0.22);
  const rigPts = [];
  const mast = (z, height, sails) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, height, 10), darkWood);
    m.position.set(0, 1.45 + height / 2, z);
    ship.add(m);
    const topY = 1.45 + height;
    rigPts.push(0, topY, z, 0, 2.1, -L / 2 - 1.55);
    rigPts.push(0, topY, z, -1.0, 1.35, z + 1.7);
    rigPts.push(0, topY, z, 1.0, 1.35, z + 1.7);
    rigPts.push(0, topY, z, -0.85, 2.3, 3.25);
    rigPts.push(0, topY, z, 0.85, 2.3, 3.25);
    for (const s of sails) {
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, s.w + 0.5, 8), darkWood);
      yard.rotation.z = Math.PI / 2;
      yard.position.set(0, s.y + s.h / 2, z);
      ship.add(yard);
      const geo = new THREE.PlaneGeometry(s.w, s.h, 18, 14);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        const u = x / s.w + 0.5, v = y / s.h + 0.5;
        p.setZ(i, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.42);
        p.setX(i, x * (0.82 + 0.18 * v));
      }
      geo.computeVertexNormals();
      const sail = new THREE.Mesh(geo, sailMaterial);
      sail.position.set(0, s.y, z + 0.06);
      ship.add(sail);
      rigPts.push(-s.w / 2 - 0.2, s.y + s.h / 2, z, 0, topY, z);
      rigPts.push(s.w / 2 + 0.2, s.y + s.h / 2, z, 0, topY, z);
    }
    return topY;
  };
  const mainTop = mast(-0.55, 6.4, [
    {w: 3.1, h: 2.1, y: 5.6},
    {w: 3.7, h: 2.5, y: 3.25},
  ]);
  mast(1.55, 5.0, [{w: 2.7, h: 2.2, y: 4.35}]);


  // flag (merah-putih) on main mast
  const flagTex = canvasTex(128, 84, (g, w, h) => {
    g.fillStyle = "#d63a2e"; g.fillRect(0, 0, w, h / 2);
    g.fillStyle = "#f7f2e6"; g.fillRect(0, h / 2, w, h / 2);
  });
  const flagGeo = new THREE.PlaneGeometry(0.72, 0.46, 10, 4);
  const fp = flagGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    fp.setZ(i, Math.sin(fp.getX(i) * 6) * 0.07 * (fp.getX(i) + 0.36));
  }
  flagGeo.computeVertexNormals();
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({
    map: flagTex, side: THREE.DoubleSide, roughness: 0.8,
    emissive: V.sailGlow, emissiveIntensity: V.sailEmissive * 0.5,
  }));
  flag.position.set(0.38, mainTop + 0.12, -0.55);
  ship.add(flag);

  const rigGeo = new THREE.BufferGeometry();
  rigGeo.setAttribute("position", new THREE.Float32BufferAttribute(rigPts, 3));
  ship.add(new THREE.LineSegments(rigGeo, new THREE.LineBasicMaterial({
    color: 0x1c1410, transparent: true, opacity: 0.75,
  })));

  return ship;
}

function buildScene(variant) {
  const V = VARIANTS[variant];
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(V.fog, V.fogD);
  const camera = new THREE.PerspectiveCamera(44, 720 / 1280, 0.1, 300);
  camera.position.set(...V.cam);
  camera.lookAt(...V.look);

  // sky dome gradient + sun glow
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        c0: {value: new THREE.Color(V.sky[0])}, c1: {value: new THREE.Color(V.sky[1])},
        c2: {value: new THREE.Color(V.sky[2])}, c3: {value: new THREE.Color(V.sky[3])},
        sunDir: {value: V.sunDir}, sunColor: {value: new THREE.Color(V.sunColor)},
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vDir;
        uniform vec3 c0,c1,c2,c3,sunColor; uniform vec3 sunDir;
        void main(){
          float h = clamp(vDir.y, -0.12, 1.0);
          vec3 col = mix(c3, c2, smoothstep(0.0, 0.16, h));
          col = mix(col, c1, smoothstep(0.14, 0.42, h));
          col = mix(col, c0, smoothstep(0.4, 0.85, h));
          float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
          col += sunColor * (pow(s, 350.0) * 2.6 + pow(s, 24.0) * 0.5 + pow(s, 4.0) * 0.18);
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  scene.add(sky);

  // clouds
  const ct = cloudTex();
  seed = 97;
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: ct, color: V.cloudTint, transparent: true,
      opacity: 0.35 + rnd() * 0.4, depthWrite: false, fog: false,
    }));
    const ang = rnd() * Math.PI * 2, dist = 55 + rnd() * 45;
    sp.position.set(Math.cos(ang) * dist, 9 + rnd() * 22, Math.sin(ang) * dist);
    const sc = 16 + rnd() * 26;
    sp.scale.set(sc, sc * 0.34, 1);
    scene.add(sp);
  }

  // distant mountain silhouettes
  const mMat = new THREE.MeshStandardMaterial({color: V.mountain, roughness: 1, flatShading: true});
  seed = 131;
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + rnd() * 0.4;
    if (Math.abs(Math.sin(ang)) < 0.25 && Math.cos(ang) > 0) continue;
    const dist = 62 + rnd() * 30;
    const m = new THREE.Mesh(new THREE.ConeGeometry(13 + rnd() * 13, 7 + rnd() * 8, 6), mMat);
    m.position.set(Math.cos(ang) * dist, 1.6, Math.sin(ang) * dist);
    m.rotation.y = rnd() * 3;
    scene.add(m);
  }

  // lights
  const sun = new THREE.DirectionalLight(V.sunColor, V.sunI);
  sun.position.copy(V.sunDir).multiplyScalar(40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -11; sun.shadow.camera.right = 11;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -4;
  sun.shadow.camera.near = 18; sun.shadow.camera.far = 75;
  sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.09;
  scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(V.hemiSky, V.hemiGround, V.hemiI));
  const fill = new THREE.DirectionalLight(0x9db8dd, 0.35);
  fill.position.set(-V.sunDir.x * 20, 12, -V.sunDir.z * 20);
  scene.add(fill);
  const cabinGlow = new THREE.PointLight(0xffb85c, V.winGlow * 5, 7, 1.8);
  cabinGlow.position.set(0, 2.1, 3.4);
  scene.add(cabinGlow);

  // ocean shader
  const oceanUniforms = {
    uTime: {value: 0},
    uDeep: {value: new THREE.Color(V.oceanDeep)},
    uShallow: {value: new THREE.Color(V.oceanShallow)},
    uGlint: {value: new THREE.Color(V.glint)},
    uSunDir: {value: V.sunDir},
    uFogColor: {value: new THREE.Color(V.fog)},
    uFogD: {value: V.fogD},
    uCam: {value: camera.position},
  };
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240, 80, 80),
    new THREE.ShaderMaterial({
      uniforms: oceanUniforms, transparent: true, depthWrite: false,
      vertexShader: `
        uniform float uTime; varying vec3 vWorld; varying vec3 vNormal;
        float wave(vec2 p, vec2 dir, float freq, float speed){
          return sin(dot(p, dir) * freq + uTime * speed);
        }
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec2 p = wp.xz;
          // amplitudo total diturunkan (0.29 -> 0.17): gelombang lama menembus
          // lambung / membuat kapal tampak melayang bergantian
          float h = wave(p, vec2(0.8,0.6), 0.32, 1.1) * 0.085
                  + wave(p, vec2(-0.5,0.9), 0.55, 1.5) * 0.05
                  + wave(p, vec2(0.2,-1.0), 1.15, 2.2) * 0.025
                  + wave(p, vec2(1.0,0.15), 2.3, 3.0) * 0.01;
          float e = 0.55;
          // gradien harus memakai SEMUA gelombang yang sama dengan h
          // (sebelumnya gelombang ke-4 hilang -> normal tidak cocok permukaan)
          float hx = wave(p+vec2(e,0.0), vec2(0.8,0.6),0.32,1.1)*0.085
                   + wave(p+vec2(e,0.0), vec2(-0.5,0.9),0.55,1.5)*0.05
                   + wave(p+vec2(e,0.0), vec2(0.2,-1.0),1.15,2.2)*0.025
                   + wave(p+vec2(e,0.0), vec2(1.0,0.15),2.3,3.0)*0.01;
          float hz = wave(p+vec2(0.0,e), vec2(0.8,0.6),0.32,1.1)*0.085
                   + wave(p+vec2(0.0,e), vec2(-0.5,0.9),0.55,1.5)*0.05
                   + wave(p+vec2(0.0,e), vec2(0.2,-1.0),1.15,2.2)*0.025
                   + wave(p+vec2(0.0,e), vec2(1.0,0.15),2.3,3.0)*0.01;
          wp.y += h;
          vNormal = normalize(vec3(-(hx-h)/e, 1.0, -(hz-h)/e));
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uDeep, uShallow, uGlint, uSunDir, uFogColor, uCam;
        uniform float uTime, uFogD;
        varying vec3 vWorld; varying vec3 vNormal;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                     mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
        }
        void main(){
          vec3 viewDir = normalize(uCam - vWorld);
          vec2 p = vWorld.xz;
          // frekuensi noise diturunkan + perturbasi normal dilembutkan:
          // versi lama shimmer/flicker seperti papan catur berkilau
          float n1 = noise(p * 0.9 + uTime * 0.18);
          float n2 = noise(p * 2.2 - uTime * 0.28);
          vec3 N = normalize(vNormal + vec3(n1 - 0.5, 0.0, n2 - 0.5) * 0.3);
          float fres = pow(1.0 - max(dot(viewDir, N), 0.0), 3.0);
          vec3 col = mix(uDeep, uShallow, fres * 0.85 + n1 * 0.18);
          vec3 hv = normalize(viewDir + normalize(uSunDir));
          float spec = pow(max(dot(N, hv), 0.0), 90.0);
          float glit = smoothstep(0.72, 0.98, noise(p * 3.2 + uTime * 0.6));
          col += uGlint * (spec * 1.5 + spec * glit * 1.6);
          float crest = smoothstep(0.8, 0.96, noise(p * 0.7 + vec2(uTime*0.14, 0.0)) * 0.6 + n2 * 0.55);
          col = mix(col, vec3(0.97,0.98,0.96), crest * 0.2);
          float dist = length(uCam - vWorld);
          float f = 1.0 - exp(-uFogD * uFogD * dist * dist);
          col = mix(col, uFogColor, clamp(f, 0.0, 1.0));
          // alpha dinaikkan: refleksi cermin di bawah tidak lagi menembus
          // sebagai balok tajam
          gl_FragColor = vec4(col, 0.9 + 0.08 * clamp(f, 0.0, 1.0));
        }`,
    }),
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.renderOrder = 2;
  scene.add(ocean);

  // planar reflection: cermin laut di bawah permukaan shader.
  // Shader custom: distorsi gelombang + redaman jarak, supaya pantulan
  // kabin/jendela tidak tampil sebagai balok cermin tajam (bug utama lama).
  const mirrorShader = {
    name: "KapalMirror",
    uniforms: {
      color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null},
      uTime: {value: 0},
    },
    vertexShader: `
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld;
      void main(){
        vUv = textureMatrix * vec4(position, 1.0);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform vec3 color; uniform sampler2D tDiffuse; uniform float uTime;
      varying vec4 vUv; varying vec3 vWorld;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
      }
      void main(){
        vec2 p = vWorld.xz;
        float d1 = noise(p * 0.55 + uTime * 0.22) - 0.5;
        float d2 = noise(p * 1.35 - uTime * 0.3) - 0.5;
        vec4 uv = vUv;
        uv.xy += vec2(d1, d2 * 1.6) * 0.055 * uv.w;
        vec3 refl = texture2DProj(tDiffuse, uv).rgb;
        float dist = length(vWorld.xz);
        float fade = exp(-dist * 0.028);
        vec3 col = mix(color * 0.55, refl * color * 1.15, 0.62 * fade + 0.1);
        gl_FragColor = vec4(col, 1.0);
      }`,
  };
  const mirror = new Reflector(new THREE.PlaneGeometry(240, 240), {
    clipBias: 0.003, textureWidth: 256, textureHeight: 256, color: 0x565e6e,
    shader: mirrorShader,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = -0.16;
  scene.add(mirror);

  // shadow catcher di atas air (ocean shader tidak menerima bayangan)
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.ShadowMaterial({opacity: 0.2}),
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.02;
  shadowCatcher.receiveShadow = true;
  shadowCatcher.renderOrder = 3;
  scene.add(shadowCatcher);

  // foam wake + hull foam ring
  const ft = foamTex();
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 12),
    new THREE.MeshBasicMaterial({map: ft, transparent: true, opacity: 0.5, depthWrite: false}),
  );
  wake.rotation.x = -Math.PI / 2;
  wake.rotation.z = Math.PI;
  wake.position.set(0, 0.09, 3.4 + 7.2); wake.renderOrder = 5;
  scene.add(wake);
  const bowFoam = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 3.4),
    new THREE.MeshBasicMaterial({map: ft, transparent: true, opacity: 0.45, depthWrite: false}),
  );
  bowFoam.rotation.x = -Math.PI / 2;
  bowFoam.position.set(0, 0.09, -3.9); bowFoam.renderOrder = 5;
  scene.add(bowFoam);
  const hullFoam = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 2.05, 40),
    new THREE.MeshBasicMaterial({map: ft, transparent: true, opacity: 0.3, depthWrite: false}),
  );
  hullFoam.rotation.x = -Math.PI / 2;
  hullFoam.scale.set(1, 2.15, 1);
  hullFoam.position.y = 0.08; hullFoam.renderOrder = 5;
  scene.add(hullFoam);

  const ship = buildShip(V);
  ship.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ship.position.y = -0.52; ship.rotation.y = variant === 2 ? -0.95 : variant === 1 ? 0.12 : -0.08;
  scene.add(ship);

  // birds
  seed = 149;
  const birds = new THREE.Group();
  const birdMat = new THREE.LineBasicMaterial({color: 0x1e2432, transparent: true, opacity: 0.8});
  for (let i = 0; i < 7; i++) {
    const bx = -16 + rnd() * 32, by = 10 + rnd() * 7, bz = -22 - rnd() * 18, s = 0.5 + rnd() * 0.5;
    const pts = [
      new THREE.Vector3(bx - s, by, bz), new THREE.Vector3(bx, by + s * 0.35, bz),
      new THREE.Vector3(bx, by + s * 0.35, bz), new THREE.Vector3(bx + s, by, bz),
    ];
    birds.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), birdMat));
  }

  scene.add(birds);
  return {scene, camera, ship, oceanUniforms, V, birds, wake, bowFoam, cabinGlow, foamTex: ft, mirror};
}

export const KapalDesain = ({variant = 1, animate = false}) => {
  const frame = useCurrentFrame();
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [handle] = useState(() => delayRender("kapal-scene"));

  const applyFrame = (s, t) => {
    s.oceanUniforms.uTime.value = t;
    if (s.mirror) s.mirror.material.uniforms.uTime.value = t;
    s.ship.position.y = -0.52 + Math.sin(t * 0.9) * 0.04 + Math.sin(t * 1.7 + 1) * 0.015;
    s.ship.rotation.z = Math.sin(t * 0.7) * 0.02;
    s.ship.rotation.x = Math.sin(t * 0.55 + 1) * 0.013;
    if (animate) {
      const keys = [
        {t: 0, cam: [-8.6, 3.4, -15.2], look: [0, 2.9, 0.3]},
        {t: 14, cam: [-15.5, 4.6, -6.5], look: [0, 3.0, 0]},
        {t: 27, cam: [-13.5, 5.2, 9.5], look: [0, 3.0, 0.4]},
        {t: 40, cam: [5.6, 3.8, 16.4], look: [0, 2.9, -0.4]},
        {t: 54, cam: [9.5, 7.5, 23.5], look: [0, 3.2, 0]},
      ];
      let a = keys[0], b = keys[keys.length - 1];
      for (let i = 0; i < keys.length - 1; i++) {
        if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
      }
      const u = Math.max(0, Math.min(1, (t - a.t) / Math.max(0.001, b.t - a.t)));
      const e = u * u * (3 - 2 * u);
      const lerp3 = (x, y) => x.map((v, i) => v + (y[i] - v) * e);
      s.camera.position.set(...lerp3(a.cam, b.cam));
      s.camera.lookAt(...lerp3(a.look, b.look));
      s.birds.position.x = Math.sin(t * 0.11) * 6;
      s.birds.position.y = Math.sin(t * 0.9) * 0.5;
      s.cabinGlow.intensity = s.V.winGlow * 5 * (1 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 13.7) * 0.05);
      s.foamTex.offset.y = -(t * 0.12) % 1;
      s.wake.material.opacity = 0.38 + Math.sin(t * 1.4) * 0.08;
      s.bowFoam.material.opacity = 0.36 + Math.sin(t * 1.9 + 2) * 0.08;
    }
  };

  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({canvas: canvasRef.current, antialias: true});
    renderer.setSize(720, 1280, false);
    renderer.toneMapping = THREE.NoToneMapping; // ACES di postprocessing
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const built = buildScene(variant);
    const composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType});
    composer.addPass(new RenderPass(built.scene, built.camera));
    composer.addPass(new EffectPass(
      built.camera,
      new BloomEffect({intensity: built.V.bloom, luminanceThreshold: 0.32, luminanceSmoothing: 0.14, mipmapBlur: true}),
      new VignetteEffect({offset: 0.26, darkness: 0.62}),
      new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC}),
    ));
    stateRef.current = {...built, renderer, composer};
    applyFrame(stateRef.current, frame / 30);
    composer.render();
    continueRender(handle);
    return () => renderer.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    applyFrame(s, frame / 30);
    s.composer.render();
  }, [frame]);

  return (
    <AbsoluteFill style={{backgroundColor: "#1a2438"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
    </AbsoluteFill>
  );
};
