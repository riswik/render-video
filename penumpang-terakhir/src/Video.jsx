import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {BloomEffect, ChromaticAberrationEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect, BlendFunction} from "postprocessing";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";
import cuesData from "./cues.json";

export const DURATION_S = 63;
const NARR_START = 2.0;
const CUES = cuesData.mouthCues;
const CUE_MAP = {A: "viseme_PP", B: "viseme_kk", C: "viseme_E", D: "viseme_aa", E: "viseme_O", F: "viseme_U", G: "viseme_FF", H: "viseme_TH", X: null};
// rentang detik (waktu video) kakek yang "berbicara"
const KAKEK_LINES = [[9.0, 11.6], [13.4, 17.6], [25.4, 33.6], [41.4, 47.6]];
const inRanges = (t, rs) => rs.some(([a, b]) => t >= a && t <= b);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => { const p = clamp01((t - a) / (b - a)); return p * p * (3 - 2 * p); };

function signTexture(text, sub, glow) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const x = c.getContext("2d");
  x.fillStyle = "#0a0f1c"; x.fillRect(0, 0, 512, 160);
  x.strokeStyle = glow ? "#ffd27a" : "#3d5a80"; x.lineWidth = 6; x.strokeRect(8, 8, 496, 144);
  x.fillStyle = glow ? "#ffe9b0" : "#cfe4ff"; x.textAlign = "center";
  x.font = "bold 72px sans-serif"; x.fillText(text, 256, 88);
  x.font = "30px sans-serif"; x.fillStyle = "#8fb4dd"; x.fillText(sub, 256, 132);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
function posterTexture(title, color) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 360;
  const x = c.getContext("2d");
  x.fillStyle = color; x.fillRect(0, 0, 256, 360);
  x.fillStyle = "rgba(255,255,255,0.92)"; x.textAlign = "center";
  x.font = "bold 44px sans-serif";
  title.split("\n").forEach((l, i) => x.fillText(l, 128, 110 + i * 56));
  x.beginPath(); x.arc(128, 280, 42, 0, Math.PI * 2); x.fillStyle = "rgba(255,255,255,0.35)"; x.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function buildTrain() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.045);
  const camera = new THREE.PerspectiveCamera(44, 720 / 1280, 0.1, 60);
  const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  // lantai + langit-langit
  add(new THREE.PlaneGeometry(3.4, 14), M(0x2c3138, 0.6), 0, 0, -3).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(3.4, 14), M(0x9aa3ad, 0.9), 0, 2.62, -3).rotation.x = Math.PI / 2;
  // dinding samping + jendela malam
  const wallMat = M(0xb8bec6, 0.8), darkMat = M(0x39404a, 0.8);
  const winMat = new THREE.MeshBasicMaterial({color: 0x10233f});
  const streaks = [];
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(0.08, 2.62, 14), wallMat, side * 1.62, 1.31, -3);
    for (let i = 0; i < 5; i++) {
      const z = 1.6 - i * 2.1;
      add(new THREE.PlaneGeometry(1.5, 0.95), winMat, side * 1.57, 1.72, z, side > 0 ? -Math.PI / 2 : Math.PI / 2);
      add(new THREE.BoxGeometry(0.05, 0.06, 1.56), darkMat, side * 1.56, 2.22, z);
      add(new THREE.BoxGeometry(0.05, 0.06, 1.56), darkMat, side * 1.56, 1.22, z);
      // lampu kota lewat di luar jendela
      const s = add(new THREE.PlaneGeometry(0.5, 0.08),
        new THREE.MeshBasicMaterial({color: i % 2 ? 0xffc978 : 0x9fd0ff, transparent: true, opacity: 0.85}),
        side * 1.58, 1.55 + (i % 3) * 0.22, z, side > 0 ? -Math.PI / 2 : Math.PI / 2);
      streaks.push({mesh: s, speed: 3.2 + i * 0.7, off: i * 2.3});
    }
    // bangku panjang
    add(new THREE.BoxGeometry(0.5, 0.12, 9), M(0x27567d, 0.95), side * 1.32, 0.46, -2.5);
    add(new THREE.BoxGeometry(0.14, 0.55, 9), M(0x1f4768, 0.95), side * 1.52, 0.78, -2.5);
    add(new THREE.BoxGeometry(0.44, 0.4, 9), darkMat, side * 1.34, 0.2, -2.5);
    // poster iklan
    const posters = [["PULANG\nLEBIH\nAWAL", "#7a2e35"], ["CUTI\nITU\nHAK", "#24506e"], ["TELEPON\nIBU", "#3d5a34"]];
    posters.forEach(([txt, col], i) => {
      add(new THREE.PlaneGeometry(0.62, 0.88),
        new THREE.MeshBasicMaterial({map: posterTexture(txt, col)}),
        side * 1.57, 2.05, -0.6 - i * 2.6, side > 0 ? -Math.PI / 2 : Math.PI / 2);
    });
  }
  // panel lampu langit-langit (bloom)
  const ceilLights = [];
  for (let i = 0; i < 4; i++) {
    ceilLights.push(add(new THREE.BoxGeometry(0.9, 0.04, 1.5),
      new THREE.MeshBasicMaterial({color: 0xfff2d8}), 0, 2.6, 1.2 - i * 2.4));
  }
  // pegangan gantung
  const straps = [];
  const strapMat = M(0xd8dde3, 0.6), ringMat = M(0xe8b13c, 0.5);
  for (const side of [-0.62, 0.62]) {
    add(new THREE.CylinderGeometry(0.022, 0.022, 11), strapMat, side, 2.32, -2.5).rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) {
      const g = new THREE.Group(); g.position.set(side, 2.32, 1.5 - i * 1.25);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3), strapMat); rod.position.y = -0.15; g.add(rod);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 10, 24), ringMat); ring.position.y = -0.38; g.add(ring);
      scene.add(g); straps.push({g, phase: i * 0.9 + side});
    }
  }
  // dinding ujung + pintu + papan stasiun
  add(new THREE.BoxGeometry(3.4, 2.62, 0.1), wallMat, 0, 1.31, -6.4);
  const doorMat = M(0x8b95a1, 0.5, {metalness: 0.35});
  const doorL = add(new THREE.BoxGeometry(0.55, 2.05, 0.06), doorMat, -0.28, 1.03, -6.32);
  const doorR = add(new THREE.BoxGeometry(0.55, 2.05, 0.06), doorMat, 0.28, 1.03, -6.32);
  const doorGlow = add(new THREE.PlaneGeometry(1.1, 2.05),
    new THREE.MeshBasicMaterial({color: 0xffe2a8, transparent: true, opacity: 0}), 0, 1.03, -6.36);
  const signMat = new THREE.MeshBasicMaterial({map: signTexture("23:58", "KERETA TERAKHIR", false)});
  add(new THREE.PlaneGeometry(1.7, 0.53), signMat, 0, 2.32, -6.33);

  // tiket kertas bercahaya
  const ticket = add(new THREE.PlaneGeometry(0.23, 0.135),
    new THREE.MeshBasicMaterial({map: signTexture("2067", "TIKET KERTAS", true), side: THREE.DoubleSide}),
    0.62, 1.02, -0.15);

  const amb = new THREE.AmbientLight(0x8fa8c8, 0.34); scene.add(amb);
  const ceil = new THREE.PointLight(0xffe8c4, 15, 12, 1.8); ceil.position.set(0, 2.45, 0.6); scene.add(ceil);
  const cool = new THREE.PointLight(0x6fa8ff, 14, 10, 1.8); cool.position.set(-1.4, 1.8, -2.2); scene.add(cool);
  const warm = new THREE.PointLight(0xffb45e, 0, 9, 1.8); warm.position.set(0.4, 1.7, -3.4); scene.add(warm);
  return {scene, camera, ceil, cool, warm, streaks, straps, signMat, doorL, doorR, doorGlow, ticket, ceilLights};
}

const CAPTIONS = words.map((w) => ({
  text: " " + w.word, startMs: (w.start + NARR_START) * 1000,
  endMs: (w.end + NARR_START) * 1000, timestampMs: (w.start + NARR_START) * 1000, confidence: 1,
}));

export const PenumpangTerakhir = () => {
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
    const env = buildTrain();
    const chars = {};
    const loader = new GLTFLoader();
    let loaded = 0;
    const addChar = (key, file, x, z, rotY) =>
      loader.load(staticFile(file), (gltf) => {
        const obj = gltf.scene;
        obj.position.set(x, 0, z); obj.rotation.y = rotY;
        env.scene.add(obj);
        const morphs = [];
        obj.traverse((n) => { if (n.isMesh && n.morphTargetDictionary) morphs.push(n); });
        const mixer = new THREE.AnimationMixer(obj);
        mixer.clipAction(gltf.animations.find((a) => a.name === "Idle") || gltf.animations[0]).play();
        chars[key] = {obj, morphs, mixer};
        loaded += 1;
        if (loaded === 2) { setReady(true); continueRender(handle); }
      });
    addChar("pemuda", "pemuda.glb", -0.42, 0.1, 0.38);
    addChar("kakek", "kakek.glb", 0.55, -0.75, -0.34);

    const composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType});
    composer.addPass(new RenderPass(env.scene, env.camera));
    const noise = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true});
    noise.blendMode.opacity.value = 0.2;
    composer.addPass(new EffectPass(env.camera,
      new BloomEffect({intensity: 0.6, luminanceThreshold: 0.24, luminanceSmoothing: 0.12, mipmapBlur: true}),
      noise,
      new VignetteEffect({offset: 0.22, darkness: 0.74}),
      new ChromaticAberrationEffect({offset: [0.0004, 0.0004]}),
      new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC}),
    ));
    stateRef.current = {renderer, env, chars, composer, signSwapped: false};
    return () => renderer.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s || !ready) return;
    const {env, chars} = s;
    for (const c of Object.values(chars)) c.mixer.setTime(t % 4);

    // --- lip-sync dari cues Rhubarb ---
    const nt = t - NARR_START;
    let viseme = null;
    if (nt >= 0) {
      const cue = CUES.find((c) => nt >= c.start && nt < c.end);
      if (cue) viseme = CUE_MAP[cue.value];
    }
    const kakekTalking = inRanges(t, KAKEK_LINES);
    const setMorph = (char, name, v) => {
      for (const mesh of char.morphs) {
        const d = mesh.morphTargetDictionary;
        if (d[name] !== undefined) mesh.morphTargetInfluences[d[name]] = v;
      }
    };
    const ALL_VISEMES = Object.values(CUE_MAP).filter(Boolean);
    const applyFace = (char, talking, expr) => {
      for (const v of ALL_VISEMES) setMorph(char, v, talking && v === viseme ? 0.55 : 0);
      setMorph(char, "jawOpen", talking && viseme ? 0.1 : 0);
      for (const [k, v] of Object.entries(expr)) setMorph(char, k, v);
    };
    const blinkP = (frame % 105) > 101 ? 1 : 0;
    const blinkK = ((frame + 47) % 123) > 119 ? 1 : 0;
    const shock = smooth(t, 9, 10) * (1 - smooth(t, 34, 40));
    const relief = smooth(t, 50, 56);
    applyFace(chars.pemuda, !kakekTalking && nt >= 0 && nt < 58.9, {
      eyeWideLeft: shock * 0.7, eyeWideRight: shock * 0.7,
      browInnerUp: 0.35 + shock * 0.4, mouthFrown: 0.45 * (1 - relief),
      mouthSmile: relief * 0.45, eyeBlinkLeft: blinkP, eyeBlinkRight: blinkP,
    });
    applyFace(chars.kakek, kakekTalking, {
      mouthSmile: 0.42, browInnerUp: 0.4, eyeSquintLeft: 0.25, eyeSquintRight: 0.25,
      eyeBlinkLeft: blinkK, eyeBlinkRight: blinkK,
    });

    // kakek memudar di akhir (terbangun)
    const fade = smooth(t, 52, 57);
    chars.kakek.obj.traverse((n) => {
      if (n.isMesh) { n.material.transparent = fade > 0; n.material.opacity = 1 - fade; }
    });
    chars.kakek.obj.visible = fade < 1;
    // tiket: di dekat kakek, lalu berpindah ke pemuda di akhir
    const ticketToPemuda = smooth(t, 52, 56);
    env.ticket.position.set(
      0.62 + (-0.18 - 0.62) * ticketToPemuda,
      1.2 + 0.05 * Math.sin(t * 1.4),
      -0.15 + 0.45 * ticketToPemuda,
    );
    env.ticket.rotation.y = 0.3 * Math.sin(t * 0.9);
    env.ticket.visible = t > 17;

    // papan stasiun berubah jadi PULANG
    if (t > 36.5 && !s.signSwapped) {
      s.signSwapped = true;
      env.signMat.map = signTexture("PULANG", "STASIUN TERAKHIR", true);
      env.signMat.needsUpdate = true;
    }
    if (t <= 36.5 && s.signSwapped) {
      s.signSwapped = false;
      env.signMat.map = signTexture("23:58", "KERETA TERAKHIR", false);
      env.signMat.needsUpdate = true;
    }
    // pintu terbuka bercahaya 46-54, lalu menutup
    const doorOpen = smooth(t, 46, 49) * (1 - smooth(t, 54, 57));
    env.doorL.position.x = -0.28 - 0.42 * doorOpen;
    env.doorR.position.x = 0.28 + 0.42 * doorOpen;
    env.doorGlow.material.opacity = doorOpen * 0.95;
    env.warm.intensity = 13 * smooth(t, 36, 44) + 16 * doorOpen;

    // lampu kota lewat + pegangan bergoyang + kedip lampu
    for (const st of env.streaks) {
      st.mesh.position.z = 2.6 - ((t * st.speed + st.off) % 11);
    }
    for (const st of env.straps) st.g.rotation.x = 0.09 * Math.sin(t * 1.9 + st.phase);
    const flickerZone = t > 28 && t < 38 ? 0.16 : 0.04;
    env.ceil.intensity = 15 * (1 + flickerZone * Math.sin(frame * 1.9) * Math.sin(frame * 0.37));

    // --- kamera per shot ---
    const shots = [
      // [mulai, x, y, z, lookX, lookY, lookZ]
      [0, 0, 1.62, 3.9, 0.05, 1.25, -0.6],
      [9, -0.42, 1.58, 1.85, -0.42, 1.42, 0.1],
      [18, 0.55, 1.56, 1.15, 0.55, 1.4, -0.75],
      [28, 0, 1.66, 3.6, 0.05, 1.3, -1.2],
      [38, 0.5, 1.54, 1.35, 0.55, 1.38, -0.75],
      [46, -0.4, 1.56, 1.95, -0.42, 1.4, 0.1],
      [54, 0, 1.64, 3.7, -0.1, 1.25, -0.4],
    ];
    let cur = shots[0], nxt = null;
    for (let i = 0; i < shots.length; i++) {
      if (t >= shots[i][0]) { cur = shots[i]; nxt = shots[i + 1] || null; }
    }
    let cam = cur.slice(1);
    if (nxt && t > nxt[0] - 1.2) {
      const p = smooth(t, nxt[0] - 1.2, nxt[0]);
      cam = cam.map((v, i) => v + (nxt[i + 1] - v) * p);
    }
    const sway = 0.02 * Math.sin(t * 1.9);
    env.camera.position.set(cam[0] + sway, cam[1] + 0.012 * Math.sin(t * 2.7), cam[2]);
    env.camera.lookAt(cam[3], cam[4], cam[5]);

    s.composer.render();
  }, [frame, fps, ready, t]);

  const titleO = interpolate(t, [0.3, 1.2, 7.5, 8.8], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const endO = interpolate(t, [57.5, 59, 62.4, 63], [0, 1, 1, 0.9], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const clockO = interpolate(t, [0.3, 1, 8.8, 9.6], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <AbsoluteFill style={{backgroundColor: "#070b14", fontFamily: "sans-serif"}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      <Audio src={staticFile("audio.mp3")} />
      <div style={{position: "absolute", top: 92, left: 0, right: 0, textAlign: "center", opacity: clockO,
        color: "#cfe4ff", fontSize: 40, fontWeight: 700, letterSpacing: 6, textShadow: "0 2px 12px rgba(0,0,0,0.8)"}}>
        23:58
      </div>
      <div style={{position: "absolute", top: 150, left: 36, right: 36, textAlign: "center", opacity: titleO,
        color: "#ffffff", fontSize: 76, fontWeight: 900, lineHeight: 1.08, textShadow: "0 4px 24px rgba(0,0,0,0.9)"}}>
        PENUMPANG<br />TERAKHIR
      </div>
      <div style={{position: "absolute", bottom: 250, left: 34, right: 34}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={57} activeColor="#ffd27a" />
      </div>
      <div style={{position: "absolute", top: 430, left: 48, right: 48, textAlign: "center", opacity: endO,
        color: "#ffe9b0", fontSize: 46, fontWeight: 800, lineHeight: 1.3, textShadow: "0 4px 24px rgba(0,0,0,0.95)"}}>
        Jangan menunggu<br />40 tahun untuk pulang.
      </div>
    </AbsoluteFill>
  );
};
