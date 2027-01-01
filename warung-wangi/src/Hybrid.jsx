import React, {useEffect, useRef, useState} from "react";
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect} from "postprocessing";

// Hybrid gaya referensi: latar warung 3D bertekstur prosedural + karakter 2D flat besar.
// Checklist: NoToneMapping + ACES post sekali, composer HalfFloat, shadow bias.

let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  return t;
}
const woodTex = (base, dark, sd) => canvasTex(512, 256, (g, w, h) => {
  seed = sd; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let p = 0; p < 6; p++) {
    const y = p * h / 6;
    g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.1})`; g.fillRect(0, y, w, h / 6);
    g.fillStyle = dark; g.fillRect(0, y, w, 4);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(60,30,10,${0.12 + rnd() * 0.22})`; g.lineWidth = 1 + rnd() * 2;
      g.beginPath(); const yy = y + 6 + rnd() * (h / 6 - 12);
      g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + rnd() * 6 - 3, w * .7, yy + rnd() * 6 - 3, w, yy); g.stroke();
    }
  }
}, 2, 1);
const wallTex = (base, sd) => canvasTex(512, 512, (g, w, h) => {
  seed = sd; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() > .5 ? "255,240,200" : "40,20,0"},${rnd() * .09})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  for (let i = 0; i < 14; i++) { const gr = g.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 60 + rnd() * 90); gr.addColorStop(0, "rgba(70,40,10,0.13)"); gr.addColorStop(1, "rgba(70,40,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, h - 46, w, 46);
});
const roofTex = () => canvasTex(512, 256, (g, w, h) => {
  seed = 31; g.fillStyle = "#8a3b26"; g.fillRect(0, 0, w, h);
  const tw = 42, th = 34;
  for (let r = 0; r < h / th + 1; r++) for (let c = -1; c < w / tw + 1; c++) {
    const x = c * tw + (r % 2) * tw / 2, y = r * th;
    const gr = g.createLinearGradient(x, y, x + tw, y);
    gr.addColorStop(0, "#6e2c1c"); gr.addColorStop(.5, "#b5563a"); gr.addColorStop(1, "#5e2417");
    g.fillStyle = gr; g.beginPath(); g.roundRect(x + 2, y, tw - 4, th + 8, 10); g.fill();
    g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, y + th - 3, tw, 4);
  }
}, 3, 2);
const awningTex = (a, b) => canvasTex(512, 128, (g, w, h) => {
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / 12, 0, w / 12, h); }
  seed = 41; for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(60,40,20,${rnd() * .12})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0.22)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, 2, 1);
function signTex(lines, bg = "#f7ead2", fg = "#3a2a1a", accent = "#d8542e") {
  return canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = "#7a4a28"; g.fillRect(0, 0, w, h);
    g.fillStyle = bg; g.fillRect(22, 22, w - 44, h - 44);
    g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(42, 42, w - 84, h - 84);
    g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((ln, i) => {
      g.fillStyle = ln.c || fg; g.font = `900 ${ln.s || 64}px Arial, sans-serif`;
      g.fillText(ln.t, w / 2, 110 + i * 118);
      if (ln.line) { g.fillStyle = fg; g.fillRect(90, 110 + i * 118 + 58, w - 180, 5); }
    });
  });
}
const groundTex = () => canvasTex(512, 512, (g, w, h) => {
  seed = 53; g.fillStyle = "#4b423c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(${rnd() > .5 ? "210,200,180" : "10,10,12"},${rnd() * .16})`; g.fillRect(rnd() * w, rnd() * h, 2.5, 2.5); }
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(20,26,34,${.18 + rnd() * .25})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 90, 12 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
}, 4, 4);

const std = (o) => new THREE.MeshStandardMaterial({roughness: .82, metalness: .02, ...o});
function box(p, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}
function cyl(p, r1, r2, h, mat, x, y, z, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}
function ball(p, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}

function warung(scene, {x = 0, wall = "#e8a83c", awnA = "#1f7a6d", awnB = "#f3ead8", sign, scale = 1, ry = 0}) {
  const g = new THREE.Group(); g.position.x = x; g.rotation.y = ry; g.scale.setScalar(scale); scene.add(g);
  const wood = std({map: woodTex("#a66a35", "#5e3a1c", 17)});
  const woodDark = std({map: woodTex("#7c4c24", "#472a12", 23)});
  // back wall + side
  box(g, 7.4, 4.6, .25, std({map: wallTex(wall, 61)}), 0, 2.3, -2.2);
  box(g, .25, 4.6, 4.4, std({map: wallTex(wall, 67)}), -3.7, 2.3, 0);
  // shelves + jars
  const jarCols = ["#d8542e", "#e8b93c", "#3f9e6e", "#c93b4a", "#f0e2c8", "#2e7ab8"];
  seed = 97;
  for (let s = 0; s < 2; s++) {
    box(g, 5.6, .14, .55, woodDark, -.4, 3.15 - s * .95, -1.85);
    for (let i = 0; i < 9; i++) {
      const jx = -3 + i * .66 + rnd() * .1, jy = 3.42 - s * .95;
      cyl(g, .17, .17, .42, std({color: jarCols[(i + s * 3) % 6], roughness: .35}), jx, jy, -1.85);
      cyl(g, .18, .18, .07, std({color: "#4a3220"}), jx, jy + .24, -1.85);
    }
  }
  // counter: wood top + teal panel front (seperti referensi)
  box(g, 7.2, .22, 1.5, wood, 0, 1.28, .9);
  box(g, 7.2, 1.18, .18, std({map: wallTex("#2e8b7d", 71)}), 0, .62, 1.58);
  for (let i = 0; i < 5; i++) box(g, .1, 1.1, .06, woodDark, -2.9 + i * 1.45, .62, 1.69);
  box(g, 7.2, .14, .1, woodDark, 0, 1.16, 1.69);
  // bowls / pot on counter
  for (let i = 0; i < 4; i++) {
    cyl(g, .3, .18, .2, std({color: "#f2ede2", roughness: .3}), -2.4 + i * 1.15, 1.5, .75);
    ball(g, .24, std({color: i % 2 ? "#c93b2e" : "#e8873a", roughness: .5}), -2.4 + i * 1.15, 1.58, .75, 1, .45, 1);
  }
  cyl(g, .52, .44, .55, std({color: "#8f979e", roughness: .35, metalness: .55}), 2.55, 1.67, .8);
  // posts + awning + roof
  [-3.55, 3.55].forEach(px => cyl(g, .09, .11, 4.9, woodDark, px, 2.45, 1.7));
  const awn = box(g, 7.9, .12, 3.4, std({map: awningTex(awnA, awnB)}), 0, 4.55, .55, .42);
  awn.castShadow = true;
  const roof = box(g, 8.4, .16, 4.6, std({map: roofTex()}), 0, 5.55, -1.1, .3);
  roof.castShadow = true;
  // hanging lamps
  [-2.4, 0, 2.4].forEach(lx => {
    cyl(g, .02, .02, .8, std({color: "#222"}), lx, 4.15, 1.35);
    ball(g, .17, std({color: "#ffd98a", emissive: "#ffb84d", emissiveIntensity: 2.4}), lx, 3.68, 1.35);
  });
  // sign board
  if (sign) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.35, .1),
      [woodDark, woodDark, woodDark, woodDark, std({map: sign}), woodDark]);
    s.position.set(-1.55, 3.1, 1.78); s.rotation.z = -.03; s.castShadow = true; g.add(s);
  }
  // stools
  [-2.2, -.4, 1.6].forEach(sx => { cyl(g, .34, .34, .1, std({color: "#c93b2e", roughness: .5}), sx, .62, 2.6); cyl(g, .06, .08, .6, woodDark, sx, .3, 2.6); });
  return g;
}

function palm(scene, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const trunk = cyl(g, .14, .22, 5.4, std({map: woodTex("#8a6a48", "#5e4630", 83)}), 0, 2.7, 0);
  trunk.rotation.z = .08;
  for (let i = 0; i < 8; i++) {
    const leaf = ball(g, 1.5, std({color: i % 2 ? "#2e8b4d" : "#37a75c", roughness: .9}), Math.cos(i / 8 * 6.28) * 1.25, 5.55 + Math.sin(i * 2.1) * .25, Math.sin(i / 8 * 6.28) * 1.25, 1.35, .16, .42);
    leaf.rotation.y = -i / 8 * 6.28; leaf.rotation.z = -.35;
  }
}

function buildScene(variant) {
  const scene = new THREE.Scene();
  const dusk = variant === 3;
  scene.background = new THREE.Color(dusk ? "#3d2c50" : "#87c5e8");
  scene.fog = new THREE.FogExp2(dusk ? "#4a3358" : "#a8cfe4", .016);
  // sky dome gradient
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: {top: {value: new THREE.Color(dusk ? "#2c2145" : "#4fa8e0")}, bot: {value: new THREE.Color(dusk ? "#e8875a" : "#dff2f7")}},
    vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h=clamp(normalize(vP).y*1.6+0.25,0.0,1.0); gl_FragColor=vec4(mix(bot,top,h),1.0); }",
  }));
  scene.add(sky);
  const sun = new THREE.DirectionalLight(dusk ? "#ffb37a" : "#fff1d6", dusk ? 2.4 : 3.1);
  sun.position.set(7, 11, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -11; sun.shadow.camera.right = 11; sun.shadow.camera.top = 11; sun.shadow.camera.bottom = -6;
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(dusk ? "#8a6ab8" : "#bfe3ff", "#7a5a38", dusk ? .75 : 1.05));
  const warm = new THREE.PointLight("#ffb84d", 26, 15, 1.8); warm.position.set(0, 3.6, 2.6); scene.add(warm);
  // wet ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 34),
    std({map: groundTex(), roughness: .32, metalness: .08}));
  ground.rotation.x = -Math.PI / 2; ground.position.z = 4; ground.receiveShadow = true; scene.add(ground);
  // puddle reflections (bright patches)
  seed = 131;
  for (let i = 0; i < 7; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(.7 + rnd() * 1.1, 24),
      new THREE.MeshStandardMaterial({color: dusk ? "#7a5a8a" : "#9fd2ea", roughness: .05, metalness: .35, transparent: true, opacity: .16}));
    p.rotation.x = -Math.PI / 2; p.position.set(-6 + rnd() * 12, .015, 3.4 + rnd() * 5.5); p.scale.y = .45; scene.add(p);
  }
  // background houses + palms
  [[-9.5, -7, "#e8d9b8"], [9.8, -8, "#dcc7a8"], [0, -13, "#e2d2b2"]].forEach(([hx, hz, col], i) => {
    box(scene, 6.5, 3.6, 4, std({map: wallTex(col, 140 + i)}), hx, 1.8, hz);
    box(scene, 7.3, .18, 5, std({map: roofTex()}), hx, 4.15, hz, .32);
    for (let wi = 0; wi < 3; wi++)
      box(scene, .85, 1.05, .08, std({color: "#3a4a5a", emissive: dusk ? "#ffb84d" : "#000000", emissiveIntensity: dusk ? 1.4 : 0}), hx - 1.9 + wi * 1.9, 2.1, hz + 2.04);
  });
  palm(scene, -8.6, -6.5, 1.0); palm(scene, 9.2, -7, 1.1); palm(scene, 6.4, -9, 1.5); palm(scene, -6.2, -9.5, 1.4);

  if (variant === 2) {
    warung(scene, {x: -4.6, wall: "#e8a83c", awnA: "#1f7a6d", sign: signTex([{t: "SAMBAL", s: 76}, {t: "BU LASTRI", s: 62, line: 1}, {t: "3.000", s: 96, c: "#d8542e"}, {t: "LEVEL 10", s: 54}]), scale: .92, ry: .16});
    warung(scene, {x: 4.9, wall: "#7fc4b8", awnA: "#c93b2e", awnB: "#f3ead8", sign: signTex([{t: "ES KELAPA", s: 64}, {t: "PAK BIMO", s: 64, line: 1}, {t: "8.000", s: 96, c: "#1f7a9e"}, {t: "SEGAR!", s: 56}]), scale: .92, ry: -.16});
  } else if (variant === 3) {
    warung(scene, {x: .4, wall: "#6fb8ad", awnA: "#c93b2e", sign: signTex([{t: "ES KELAPA", s: 64}, {t: "PAK BIMO", s: 64, line: 1}, {t: "8.000", s: 96, c: "#1f7a9e"}, {t: "NAIK!", s: 60, c: "#d8542e"}]), ry: -.1});
  } else {
    warung(scene, {x: .3, wall: "#e8a83c", awnA: "#1f7a6d", sign: signTex([{t: "SAMBAL", s: 80}, {t: "3.000", s: 104, c: "#d8542e", line: 1}, {t: "LEVEL:", s: 58}, {t: "10!!", s: 92, c: "#c93b2e"}]), ry: -.07});
  }
  return scene;
}

// ---- Karakter 2D flat besar (proporsi referensi: kepala oval raksasa) ----
export function Char({x, y, s = 1, flip = false, hijab, hair = "#2b2118", shirt = "#3f9e6e", skin = "#fff7ee", expr = "smile", arm = "down", apron}) {
  const mouth = {
    smile: "M-26 62 Q0 84 26 62", laugh: "M-30 58 Q0 96 30 58 Q0 74 -30 58",
    shock: "", spicy: "M-24 74 Q-12 60 0 74 Q12 60 24 74", smug: "M-20 68 Q8 80 28 60",
  }[expr];
  const eyes = expr === "spicy" || expr === "laugh"
    ? <><path d="M-62 6 Q-42 -14 -22 6" /><path d="M22 6 Q42 -14 62 6" /></>
    : expr === "shock"
    ? <><circle cx="-42" cy="2" r="17" fill="#fff" /><circle cx="42" cy="2" r="17" fill="#fff" /><circle cx="-42" cy="4" r="6" fill="#1a1512" stroke="none" /><circle cx="42" cy="4" r="6" fill="#1a1512" stroke="none" /></>
    : <><ellipse cx="-42" cy="2" rx="10" ry="15" fill="#1a1512" stroke="none" /><ellipse cx="42" cy="2" rx="10" ry="15" fill="#1a1512" stroke="none" /><circle cx="-38" cy="-3" r="3.5" fill="#fff" stroke="none" /><circle cx="46" cy="-3" r="3.5" fill="#fff" stroke="none" /></>;
  const armPath = {
    down: ["M-88 215 Q-128 300 -112 368", "M88 215 Q128 300 112 368"],
    wave: ["M-88 215 Q-128 300 -112 368", "M88 205 Q150 150 158 78"],
    point: ["M-88 215 Q-128 300 -112 368", "M88 220 Q168 215 205 185"],
    hold: ["M-88 215 Q-70 310 -18 338", "M88 215 Q70 310 18 338"],
    run: ["M-88 215 Q-150 260 -168 205", "M88 215 Q150 250 140 320"],
  }[arm];
  return (
    <svg width={460 * s} height={640 * s} viewBox="-230 -190 460 640"
      style={{position: "absolute", left: x - 230 * s, top: y - 190 * s, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible", filter: "drop-shadow(0 14px 14px rgba(40,20,5,0.35))"}}>
      <defs>
        <radialGradient id={`fc${x}`} cx="42%" cy="34%" r="80%">
          <stop offset="0%" stopColor="#ffffff" /><stop offset="72%" stopColor={skin} /><stop offset="100%" stopColor="#f0ddc8" />
        </radialGradient>
        <linearGradient id={`sh${x}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shirt} /><stop offset="100%" stopColor="#00000055" />
        </linearGradient>
      </defs>
      <g stroke="#1a1512" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-80 190 Q0 160 80 190 L88 415 Q0 448 -88 415 Z" fill={shirt} />
        {apron && <path d="M-52 225 L52 225 L62 410 Q0 430 -62 410 Z" fill={apron} />}
        <path d={armPath[0]} fill="none" strokeWidth="34" stroke="#1a1512" />
        <path d={armPath[1]} fill="none" strokeWidth="34" stroke="#1a1512" />
        <path d={armPath[0]} fill="none" strokeWidth="24" stroke={shirt} />
        <path d={armPath[1]} fill="none" strokeWidth="24" stroke={shirt} />
        <circle cx={arm === "wave" ? 160 : arm === "point" ? 208 : arm === "run" ? -168 : arm === "hold" ? -18 : -112} cy={arm === "wave" ? 72 : arm === "point" ? 182 : arm === "run" ? 200 : arm === "hold" ? 340 : 372} r="21" fill={skin} />
        <circle cx={arm === "wave" || arm === "point" ? -112 : arm === "run" ? 140 : arm === "hold" ? 18 : 112} cy={arm === "hold" ? 340 : arm === "run" ? 322 : 372} r="21" fill={skin} />
        {hijab
          ? <path d="M-118 118 Q-132 -120 0 -138 Q132 -120 118 118 Q104 205 58 218 L-58 218 Q-104 205 -118 118Z" fill={hijab} />
          : <path d="M-112 -38 Q-118 -140 0 -148 Q118 -140 112 -38 Q84 -96 30 -88 Q-40 -104 -78 -70 Q-100 -52 -112 -38Z" fill={hair} />}
        <ellipse cx="0" cy="8" rx="104" ry="126" fill={`url(#fc${x})`} />
        {hijab && <path d="M-104 -30 Q-96 -128 0 -134 Q96 -128 104 -30 Q70 -92 0 -94 Q-70 -92 -104 -30Z" fill={hijab} />}
        <ellipse cx="-66" cy="48" rx="20" ry="12" fill="#ffb3a0" opacity=".75" stroke="none" />
        <ellipse cx="66" cy="48" rx="20" ry="12" fill="#ffb3a0" opacity=".75" stroke="none" />
        <g fill="none" strokeWidth="8">{eyes}</g>
        <path d="M-64 -34 Q-42 -46 -22 -36" fill="none" strokeWidth="7" />
        <path d="M22 -36 Q42 -46 64 -34" fill="none" strokeWidth="7" />
        {expr === "shock"
          ? <ellipse cx="0" cy="72" rx="20" ry="27" fill="#7a2e22" />
          : <path d={mouth} fill={expr === "laugh" ? "#7a2e22" : "none"} strokeWidth="8" />}
        {expr === "spicy" && <>
          <path d="M-30 96 Q0 150 30 96 Q14 108 0 96 Q-14 108 -30 96Z" fill="#e8542e" strokeWidth="6" />
          <path d="M-120 -70 q14 -26 0 -46 q-14 20 0 46Z" fill="#f08a3c" strokeWidth="6" />
          <path d="M122 -60 q14 -26 0 -46 q-14 20 0 46Z" fill="#e8542e" strokeWidth="6" />
        </>}
      </g>
    </svg>
  );
}

export function Caption({parts}) {
  return (
    <div style={{position: "absolute", left: 0, right: 0, bottom: 118, textAlign: "center",
      fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 47, letterSpacing: .5, lineHeight: 1.18,
      textShadow: "3px 3px 0 #14100c,-3px 3px 0 #14100c,3px -3px 0 #14100c,-3px -3px 0 #14100c,0 6px 14px rgba(0,0,0,.45)"}}>
      {parts.map((p, i) => <span key={i} style={{color: p.k ? "#ffd21f" : "#ffffff"}}>{p.t}</span>)}
    </div>
  );
}


// Cache stage per variant: scene/tekstur dibangun sekali per worker Remotion,
// kamera digerakkan deterministik per frame (push-in/pan/roll handheld).
const stageCache = {canvas: null, renderer: null, scenes: {}, variant: null, cam: null, composer: null};
const CAM_BASE = {
  1: {pos: [1.4, 2.85, 10.6], look: [0, 2.55, 0]},
  2: {pos: [0, 3.4, 15.5], look: [0, 2.5, 0]},
  3: {pos: [-1.6, 2.9, 11.2], look: [.4, 2.6, 0]},
};
function getStage(canvas, variant) {
  if (stageCache.canvas !== canvas) {
    if (stageCache.renderer) stageCache.renderer.dispose();
    const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
    renderer.setSize(720, 1280, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    Object.assign(stageCache, {canvas, renderer, scenes: {}, variant: null, cam: null, composer: null});
  }
  if (stageCache.variant !== variant) {
    if (!stageCache.scenes[variant]) stageCache.scenes[variant] = buildScene(variant);
    const scene = stageCache.scenes[variant];
    const cam = new THREE.PerspectiveCamera(46, 720 / 1280, .1, 140);
    const composer = new EffectComposer(stageCache.renderer, {frameBufferType: THREE.HalfFloatType});
    composer.addPass(new RenderPass(scene, cam));
    composer.addPass(new EffectPass(cam,
      new BloomEffect({intensity: .55, luminanceThreshold: .72, mipmapBlur: true}),
      new VignetteEffect({offset: .24, darkness: .62}),
      new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC})));
    Object.assign(stageCache, {variant, cam, composer});
  }
  return stageCache;
}

export function HybridScene({variant = 1, t = 0, from = 0, dur = 4, panDir = 1, children}) {
  const ref = useRef(null);
  const [handle] = useState(() => delayRender("hybrid-scene"));
  const frame = useCurrentFrame();
  useEffect(() => {
    const {cam, composer} = getStage(ref.current, variant);
    const base = CAM_BASE[variant];
    const p = Math.min(1, Math.max(0, (t - from) / dur));
    const easeP = 1 - Math.pow(1 - p, 3);
    cam.position.set(
      base.pos[0] + panDir * (easeP - .5) * .85 + Math.sin(t * 2.1) * .045,
      base.pos[1] + Math.sin(t * 1.7 + 1) * .055 - easeP * .12,
      base.pos[2] - easeP * 1.15);
    cam.lookAt(base.look[0] + panDir * (easeP - .5) * .35, base.look[1], base.look[2]);
    cam.rotation.z += Math.sin(t * .9) * .016;
    composer.render();
    continueRender(handle);
  }, [variant, handle, frame, t, from, dur, panDir]);
  return (
    <AbsoluteFill style={{background: variant === 3 ? "#3d2c50" : "#87c5e8", overflow: "hidden"}}>
      <canvas ref={ref} width={720} height={1280} style={{width: 720, height: 1280}} />
      <div style={{position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, transparent 55%, rgba(60,25,5,0.28) 100%)", pointerEvents: "none"}} />
      {children}
    </AbsoluteFill>
  );
}

export function HybridStill({variant = 1}) {
  return (
    <HybridScene variant={variant} t={2} from={0} dur={4}>
      {variant === 1 && <>
        <Char x={478} y={520} s={1.06} hijab="#7a4fa3" shirt="#8a5fb5" apron="#f3ead8" expr="smug" arm="point" />
        <Char x={168} y={640} s={.94} shirt="#2e9e6e" expr="shock" arm="hold" />
        <Caption parts={[{t: "SAMBALNYA CUMA "}, {t: "3.000,", k: 1}]} />
      </>}
      {variant === 2 && <>
        <Char x={150} y={700} s={.62} hijab="#7a4fa3" shirt="#8a5fb5" apron="#f3ead8" expr="laugh" arm="wave" />
        <Char x={360} y={730} s={.7} shirt="#2e9e6e" expr="spicy" arm="run" />
        <Char x={575} y={700} s={.62} shirt="#e8873a" expr="smug" arm="point" flip />
        <Caption parts={[{t: "YANG BELI SAMPAI "}, {t: "LARI", k: 1}, {t: " MENYEBERANG."}]} />
      </>}
      {variant === 3 && <>
        <Char x={205} y={600} s={1.02} shirt="#2e9e6e" expr="spicy" arm="run" />
        <Char x={520} y={545} s={.98} shirt="#e8873a" apron="#f3ead8" expr="laugh" arm="wave" flip />
        <Caption parts={[{t: "ESNYA NAIK JADI "}, {t: "8.000!", k: 1}]} />
      </>}
    </HybridScene>
  );
}
