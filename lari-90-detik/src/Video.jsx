import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {BloomEffect, ChromaticAberrationEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect, BlendFunction} from "postprocessing";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";

export const DURATION_S = 45;
const NARR_START = 1.5;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => { const p = clamp01((t - a) / (b - a)); return p * p * (3 - 2 * p); };
// kecepatan dunia: kencang, slow-motion 34-38, berhenti payoff
const speedAt = (t) => t < 34 ? 7.5 : t < 38 ? 1.6 : t < 39.5 ? 3.5 : 0.25;
const distAt = (t) => { // integral kasar deterministik
  let d = 0; const dt = 0.05;
  for (let x = 0; x < t; x += dt) d += speedAt(x) * dt;
  return d;
};

function neonTexture(text, color) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512;
  const x = c.getContext("2d");
  x.fillStyle = "#0b0e18"; x.fillRect(0, 0, 256, 512);
  x.strokeStyle = color; x.lineWidth = 8; x.strokeRect(14, 14, 228, 484);
  x.fillStyle = color; x.textAlign = "center"; x.font = "bold 92px sans-serif";
  [...text].forEach((ch, i) => x.fillText(ch, 128, 130 + i * 108));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
function signTexture(text, sub, glow) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const x = c.getContext("2d");
  x.fillStyle = "#0a0f1c"; x.fillRect(0, 0, 512, 160);
  x.strokeStyle = glow ? "#ffd27a" : "#3d5a80"; x.lineWidth = 6; x.strokeRect(8, 8, 496, 144);
  x.fillStyle = glow ? "#ffe9b0" : "#cfe4ff"; x.textAlign = "center";
  x.font = "bold 68px sans-serif"; x.fillText(text, 256, 86);
  x.font = "30px sans-serif"; x.fillStyle = "#8fb4dd"; x.fillText(sub, 256, 130);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function buildAlley() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.FogExp2(0x05070f, 0.035);
  const camera = new THREE.PerspectiveCamera(50, 720 / 1280, 0.1, 80);
  const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  add(new THREE.PlaneGeometry(7, 90), M(0x232830, 0.5), 0, 0, -30).rotation.x = -Math.PI / 2;
  // marka jalan bergerak (relatif dist)
  const marks = [];
  for (let i = 0; i < 22; i++) {
    marks.push(add(new THREE.PlaneGeometry(0.14, 1.1),
      new THREE.MeshBasicMaterial({color: 0xffd27a}), 0, 0.012, -i * 2.2).rotateX(-Math.PI / 2));
  }
  // gedung + neon kedua sisi, segmen berulang
  const segs = [];
  const neons = [["ラーメン", "#ff4d7e"], ["カラオケ", "#37c8ff"], ["TOKYO", "#ffd23c"], ["ホテル", "#9d6bff"], ["コンビニ", "#3cff9d"], ["BAR", "#ff7a3c"]];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    for (const side of [-1, 1]) {
      const h = 4.5 + (i % 4);
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, h, 3.6), M(i % 2 ? 0x1b2233 : 0x252b3a, 0.9));
      b.position.set(side * 3.1, h / 2, 0); g.add(b);
      const [txt, col] = neons[(i + (side > 0 ? 3 : 0)) % neons.length];
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.2),
        new THREE.MeshBasicMaterial({map: neonTexture(txt, col)}));
      sign.position.set(side * 1.86, 2.1, 0.6); sign.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(sign);
      for (let wnd = 0; wnd < 4; wnd++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55),
          new THREE.MeshBasicMaterial({color: (i + wnd) % 3 ? 0xffc978 : 0x9fd0ff}));
        win.position.set(side * 1.89, 1.4 + wnd * 0.95, -1.1);
        win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(win);
      }
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10),
        new THREE.MeshBasicMaterial({color: 0xffe2a8}));
      lamp.position.set(side * 1.7, 3.1, -1.6); g.add(lamp);
    }
    g.position.z = -i * 4.2;
    scene.add(g); segs.push(g);
  }
  // rintangan: pagar (vault), shutter (slide), sepeda (dodge), tangga, kereta
  const fence = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.05), M(0x9aa3ad, 0.4, {metalness: 0.6}));
    bar.position.set(-1.2 + i * 0.4, 0.52, 0); fence.add(bar);
  }
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6), M(0xc8cfd8, 0.4, {metalness: 0.6}));
  rail.rotation.z = Math.PI / 2; rail.position.y = 1.05; fence.add(rail);
  scene.add(fence);
  const shutter = new THREE.Group();
  const shutPanel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 0.08), M(0x5a6472, 0.55, {metalness: 0.4}));
  shutPanel.position.y = 1.75; shutter.add(shutPanel);
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.1), M(0x39404a, 0.5));
    slat.position.y = 1.15 + i * 0.3; shutter.add(slat);
  }
  const shutSign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5),
    new THREE.MeshBasicMaterial({map: signTexture("閉店", "TUTUP", false)}));
  shutSign.position.set(0, 2.75, 0.06); shutter.add(shutSign);
  scene.add(shutter);
  const bike = new THREE.Group();
  for (const dz of [-0.42, 0.42]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 24), M(0x22262e, 0.6));
    wheel.position.set(0, 0.33, dz); bike.add(wheel);
  }
  const frameBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95), M(0xd84040, 0.4, {metalness: 0.5}));
  frameBar.rotation.x = Math.PI / 2.4; frameBar.position.y = 0.55; bike.add(frameBar);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.35), M(0x8a6a3c, 0.9));
  basket.position.set(0, 0.78, 0.55); bike.add(basket);
  scene.add(bike);
  const stairs = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.55), M(0x39404a, 0.8));
    step.position.set(0, 0.08 + i * 0.16, -i * 0.55); stairs.add(step);
  }
  scene.add(stairs);
  // kereta di ujung (muncul 27+)
  const train = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.9, 1.2), M(0xb8c4ce, 0.35, {metalness: 0.55}));
  body.position.y = 1.75; train.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.4, 0.06), M(0x2e9e5b, 0.5));
  stripe.position.set(0, 1.15, 0.62); train.add(stripe);
  for (let i = 0; i < 5; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.8), new THREE.MeshBasicMaterial({color: 0xffe9b0}));
    win.position.set(-2.5 + i * 1.25, 2.15, 0.62); train.add(win);
  }
  const tDoorL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.0, 0.08), M(0x8b95a1, 0.4, {metalness: 0.5}));
  tDoorL.position.set(-0.32, 1.35, 0.63); train.add(tDoorL);
  const tDoorR = tDoorL.clone(); tDoorR.position.x = 0.32; train.add(tDoorR);
  const tGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.0),
    new THREE.MeshBasicMaterial({color: 0xfff0c0, transparent: true, opacity: 0.55}));
  tGlow.position.set(0, 1.35, 0.58); train.add(tGlow);
  const tSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6),
    new THREE.MeshBasicMaterial({map: signTexture("23:59", "KERETA TERAKHIR", true)}));
  tSign.position.set(0, 3.45, 0.4); train.add(tSign);
  train.position.set(0, 0, -16); scene.add(train);

  // garis kecepatan
  const lineGeo = new THREE.BufferGeometry();
  const N = 90, pos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = (Math.sin(i * 37.7) * 2.4), y = 0.3 + ((i * 53) % 30) / 10, z = -((i * 29) % 26);
    pos.set([x, y, z, x, y, z + 0.9], i * 6);
  }
  lineGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const speedLines = new THREE.LineSegments(lineGeo,
    new THREE.LineBasicMaterial({color: 0x9fd0ff, transparent: true, opacity: 0.4}));
  scene.add(speedLines);
  // partikel debu
  const pGeo = new THREE.BufferGeometry();
  const PN = 260, ppos = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) ppos.set([Math.sin(i * 91.3) * 2.6, ((i * 37) % 34) / 10, -((i * 41) % 30)], i * 3);
  pGeo.setAttribute("position", new THREE.BufferAttribute(ppos, 3));
  const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({color: 0xffd9a0, size: 0.035, transparent: true, opacity: 0.75}));
  scene.add(dust);

  scene.add(new THREE.AmbientLight(0x8fa8c8, 0.75));
  const key = new THREE.PointLight(0xffd9a0, 26, 16, 1.7); key.position.set(1.6, 3.2, 2.5); scene.add(key);
  const rim = new THREE.PointLight(0xff4d7e, 20, 14, 1.7); rim.position.set(-2.2, 2.2, -3); scene.add(rim);
  const cool = new THREE.PointLight(0x37c8ff, 16, 14, 1.7); cool.position.set(2.2, 2.4, -5); scene.add(cool);
  return {scene, camera, segs, marks, fence, shutter, bike, stairs, train, tDoorL, tDoorR, speedLines, dust, rim, cool};
}

const CAPTIONS = words.map((w) => ({
  text: " " + w.word, startMs: (w.start + NARR_START) * 1000,
  endMs: (w.end + NARR_START) * 1000, timestampMs: (w.start + NARR_START) * 1000, confidence: 1,
}));
// [mulai, selesai, nama klip]
const CLIPS = [
  [0, 6.4, "Run"], [6.4, 8.2, "Vault over obstacle"], [8.2, 10.6, "Run"],
  [10.6, 12.4, "Running slide"], [12.4, 16.2, "Run"], [16.2, 17.6, "Side dodge left"],
  [17.6, 20.5, "Run"], [20.5, 21.9, "Forward roll"], [21.9, 33.6, "Run"],
  [33.6, 38.2, "Running jump"], [38.2, 45, "Idle"],
];

export const Lari90Detik = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [handle] = useState(() => delayRender("load-glb"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({canvas: canvasRef.current, antialias: true});
    renderer.setSize(720, 1280, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const env = buildAlley();
    const loader = new GLTFLoader();
    loader.load(staticFile("pelari.glb"), (gltf) => {
      const obj = gltf.scene;
      obj.rotation.y = Math.PI; // menghadap kamera saat lari ke arah +z dunia bergerak
      env.scene.add(obj);
      const mixer = new THREE.AnimationMixer(obj);
      const actions = {};
      for (const clip of gltf.animations) {
        const a = mixer.clipAction(clip);
        a.enabled = true; a.setEffectiveWeight(0); a.play();
        actions[clip.name] = a;
      }
      stateRef.current = {renderer, env, obj, mixer, actions, composer: null};
      const composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType});
      composer.addPass(new RenderPass(env.scene, env.camera));
      const noise = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true});
      noise.blendMode.opacity.value = 0.16;
      composer.addPass(new EffectPass(env.camera,
        new BloomEffect({intensity: 0.85, luminanceThreshold: 0.2, luminanceSmoothing: 0.12, mipmapBlur: true}),
        noise,
        new VignetteEffect({offset: 0.2, darkness: 0.72}),
        new ChromaticAberrationEffect({offset: [0.0006, 0.0006]}),
        new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC}),
      ));
      stateRef.current.composer = composer;
      setReady(true); continueRender(handle);
    });
    return () => renderer.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s || !ready) return;
    const {env, obj, mixer, actions} = s;
    const dist = distAt(t);
    // dunia bergerak ke arah kamera
    for (let i = 0; i < env.segs.length; i++) {
      env.segs[i].position.z = 3 - ((i * 4.2 + dist) % (12 * 4.2));
    }
    for (let i = 0; i < env.marks.length; i++) {
      env.marks[i].position.z = 3 - ((i * 2.2 + dist) % (22 * 2.2));
    }
    env.speedLines.position.z = (dist * 1.6) % 3;
    env.speedLines.material.opacity = t < 34 ? 0.42 : t < 38 ? 0.15 : 0.05;
    env.dust.position.z = (dist * 0.8) % 4;
    env.rim.intensity = 16 + 9 * Math.sin(t * 2.3);
    env.cool.intensity = 13 + 8 * Math.cos(t * 1.9);
    // rintangan datang sesuai beat
    const obstacle = (mesh, at, x = 0) => {
      const z = -(at - t) * 7.5;
      mesh.position.set(x, mesh.position.y, z);
      mesh.visible = z > -30 && z < 4;
    };
    obstacle(env.fence, 7.3);
    obstacle(env.shutter, 11.5);
    obstacle(env.bike, 16.9, 0.75);
    env.bike.rotation.y = 0.5;
    obstacle(env.stairs, 24.5);
    // kereta: mendekat 27-38, lalu diam di payoff
    const trainZ = t < 27 ? -30 : t < 38 ? -17 + 8 * smooth(t, 27, 38) : -9;
    env.train.position.z = trainZ;
    env.train.visible = t > 25;
    const doorClose = smooth(t, 30, 37.6);
    env.tDoorL.position.x = -0.62 + 0.3 * doorClose;
    env.tDoorR.position.x = 0.62 - 0.3 * doorClose;

    // karakter: klip mocap per beat + posisi
    for (const [a, b, name] of CLIPS) {
      const act = actions[name];
      if (!act) continue;
      const active = t >= a && t < b;
      const fadeIn = clamp01((t - a) / 0.18), fadeOut = clamp01((b - t) / 0.18);
      act.setEffectiveWeight(active ? Math.min(fadeIn, fadeOut, 1) : 0);
      if (active) {
        const dur = act.getClip().duration;
        const local = name === "Run" ? (t * 1.35) % dur : Math.min(t - a, dur - 0.001);
        act.time = local;
      }
    }
    mixer.update(0);
    const jumpArc = t > 33.6 && t < 38.2 ? Math.sin(clamp01((t - 33.6) / 4.6) * Math.PI) * 0.55 : 0;
    const dodgeX = t > 16.2 && t < 17.6 ? -0.85 * Math.sin(clamp01((t - 16.2) / 1.4) * Math.PI) : 0;
    const payoffSit = smooth(t, 39, 41);
    obj.position.set(dodgeX, jumpArc - payoffSit * 0.55, t > 33.6 && t < 38.2 ? -2.6 * smooth(t, 33.6, 38.2) : t > 38 ? -2.6 : 0);
    obj.rotation.y = Math.PI + (t > 38 ? smooth(t, 38, 40) * Math.PI : 0.12 * Math.sin(t * 2.2));
    obj.rotation.x = payoffSit * 0.18;

    // kamera: shot cepat, whip antar shot
    const shots = [
      [0, 0, 1.5, 4.6, 0, 1.25, 0],
      [3, 2.6, 1.35, 2.6, 0, 1.2, -0.4],
      [6.4, -2.4, 1.1, 3.2, 0, 1.15, -0.6],
      [10.6, 0, 0.75, 4.2, 0, 1.05, -0.5],
      [14, 2.8, 1.5, 2.2, -0.3, 1.2, -0.6],
      [20.5, -1.8, 0.9, 3.8, 0, 1.3, -0.8],
      [27, 0, 1.65, 5.2, 0, 1.3, -2.2],
      [33.6, 2.2, 1.45, 3.4, 0, 1.35, -1.4],
      [38.2, 0, 1.55, 4.4, 0, 1.2, -1.2],
    ];
    let cur = shots[0], nxt = null;
    for (let i = 0; i < shots.length; i++) if (t >= shots[i][0]) { cur = shots[i]; nxt = shots[i + 1] || null; }
    let cam = cur.slice(1);
    if (nxt && t > nxt[0] - 0.28) {
      const p = smooth(t, nxt[0] - 0.28, nxt[0]);
      cam = cam.map((v, i) => v + (nxt[i + 1] - v) * p);
    }
    const shakeAmp = t < 34 ? 0.035 : t < 38 ? 0.012 : 0.006;
    const shake = shakeAmp * Math.sin(frame * 2.6) * Math.sin(frame * 0.9);
    env.camera.position.set(cam[0] + shake, cam[1] + shake * 0.7, cam[2]);
    env.camera.lookAt(cam[3], cam[4], cam[5]);
    env.camera.fov = 50 + (t < 34 ? 7 * Math.sin(t * 1.7) : 0);
    env.camera.updateProjectionMatrix();
    s.composer.render();
  }, [frame, fps, ready, t]);

  const titleO = interpolate(t, [0.2, 0.9, 3.4, 4.2], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const endO = interpolate(t, [40.5, 42, 44.6, 45], [0, 1, 1, 0.95], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const flash = [6.4, 10.6, 16.2, 33.6].reduce((acc, at) =>
    acc + interpolate(t, [at, at + 0.12, at + 0.4], [0, 0.55, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}), 0);

  return (
    <AbsoluteFill style={{backgroundColor: "#05070f", fontFamily: "sans-serif"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      <Audio src={staticFile("audio.mp3")} />
      <AbsoluteFill style={{backgroundColor: "#fff3d6", opacity: Math.min(flash, 0.6)}} />
      <div style={{position: "absolute", top: 120, left: 30, right: 30, textAlign: "center", opacity: titleO,
        color: "#ffffff", fontSize: 92, fontWeight: 900, lineHeight: 1.05, textShadow: "0 4px 28px rgba(0,0,0,0.95)"}}>
        LARI<br />90 DETIK
      </div>
      <div style={{position: "absolute", bottom: 240, left: 34, right: 34}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={56} activeColor="#ffd23c" />
      </div>
      <div style={{position: "absolute", top: 400, left: 44, right: 44, textAlign: "center", opacity: endO,
        color: "#ffe9b0", fontSize: 50, fontWeight: 800, lineHeight: 1.3, textShadow: "0 4px 24px rgba(0,0,0,0.95)"}}>
        Kadang pulang harus<br />dikejar sekuat tenaga.
      </div>
    </AbsoluteFill>
  );
};
