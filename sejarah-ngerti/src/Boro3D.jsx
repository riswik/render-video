import React, {useEffect, useRef} from "react";
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";

let cache = null;
function loadGLB() {
  if (cache) return cache;
  cache = new Promise((res, rej) => {
    new GLTFLoader().load(staticFile("borobudur3d.glb"), (g) => res(g.scene), undefined, rej);
  });
  return cache;
}

const F = "'Noto Sans',Arial,sans-serif";
function Pill({x, y, text, color = "#16a34a", fs = 21}) {
  return (
    <div style={{position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)",
      background: color, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: fs,
      padding: "7px 16px", borderRadius: 999, boxShadow: "0 6px 16px rgba(20,30,40,.35)",
      whiteSpace: "nowrap", letterSpacing: 0.4}}>{text}</div>
  );
}

export function Borobudur3D() {
  const ref = useRef(null);
  const frame = useCurrentFrame();
  useEffect(() => {
    const handle = delayRender("boro3d");
    let renderer;
    loadGLB().then((scene0) => {
      const scene = scene0.clone(true);
      renderer = new THREE.WebGLRenderer({antialias: true, canvas: ref.current});
      renderer.setSize(720, 1280, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const cam = new THREE.PerspectiveCamera(40, 720 / 1280, 0.1, 200);
      const t = frame / 30;
      const ang = 0.545 + Math.sin(t * 0.25) * 0.03;
      const dist = 25.5;
      cam.position.set(Math.sin(ang) * dist, 10.6, Math.cos(ang) * dist);
      cam.lookAt(0, 1.75, -0.4);
      const sky = new THREE.Scene();
      sky.background = new THREE.Color(0x9fc6e8);
      sky.fog = new THREE.Fog(0xf2d9b4, 34, 85);
      sky.add(scene);
      scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const sun = new THREE.DirectionalLight(0xffc890, 3.4);
      sun.position.set(14, 12, -18);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -11; sun.shadow.camera.right = 11;
      sun.shadow.camera.top = 11; sun.shadow.camera.bottom = -11;
      sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.05;
      sky.add(sun);
      sky.add(new THREE.HemisphereLight(0xbdd8f2, 0x8a7a5e, 0.95));
      const fill = new THREE.DirectionalLight(0xffe4c0, 0.7);
      fill.position.set(-10, 8, 16);
      sky.add(fill);
      renderer.render(sky, cam);
      continueRender(handle);
    }).catch((e) => { console.error(e); continueRender(handle); });
    return () => { if (renderer) renderer.dispose(); };
  }, [frame]);

  return (
    <AbsoluteFill style={{background: "linear-gradient(180deg,#7fb2e0 0%,#cfe4f2 34%,#ffe3b8 58%,#f7d9ae 100%)"}}>
      <canvas ref={ref} width={720} height={1280} style={{position: "absolute", inset: 0, width: 720, height: 1280}} />
      {/* header */}
      <div style={{position: "absolute", top: 0, left: 0, right: 0, background: "#141a22", padding: "26px 30px 20px", fontFamily: F}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
          <div style={{color: "#fff", fontWeight: 900, fontSize: 37, letterSpacing: 0.5}}>BOROBUDUR TANPA SEMEN</div>
          <div style={{background: "#f5c518", color: "#141a22", fontWeight: 900, fontSize: 21, padding: "5px 13px", borderRadius: 999}}>1/8</div>
        </div>
        <div style={{color: "#f5c518", fontWeight: 800, fontSize: 23, marginTop: 6}}>Bab 1 · Candi sebesar gunung, kok bisa?</div>
        <div style={{height: 8, background: "#ffffff2e", borderRadius: 99, marginTop: 14}}>
          <div style={{width: "12.5%", height: 8, background: "#f5c518", borderRadius: 99}} />
        </div>
      </div>
      <Pill x={512} y={470} text="72 STUPA BERLUBANG" color="#b45309" />
      <Pill x={150} y={640} text="6 TERAS PERSEGI" color="#166534" />
      <Pill x={548} y={812} text="ALAS 123 × 123 M" color="#1d4ed8" />
      <Pill x={178} y={930} text="±2 JUTA BATU" color="#be123c" />
      {/* caption */}
      <div style={{position: "absolute", left: 36, right: 36, bottom: 54, textAlign: "center", fontFamily: F}}>
        <span style={{background: "rgba(10,14,20,.82)", color: "#fff", fontWeight: 900, fontSize: 40,
          padding: "12px 22px", borderRadius: 18, lineHeight: 1.25, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone"}}>
          BATUNYA CUMA <span style={{color: "#f5c518"}}>DIKUNCI</span>, TANPA SEMEN!
        </span>
      </div>
    </AbsoluteFill>
  );
}
