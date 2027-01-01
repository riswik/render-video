import React from "react";
import {AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame} from "remotion";
import {Caption, Char, HybridScene} from "./Hybrid.jsx";

export const FPS = 30, DUR = 60;
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"};
const ease = {...clamp, easing: Easing.out(Easing.cubic)};
const bob = (t, a = 6, f = 5) => Math.sin(t * f) * a;
const runBob = (t) => -Math.abs(Math.sin(t * 11)) * 26;

// caption frasa besar: putih + kata kunci kuning (gaya referensi)
const CAPS = [
  [0.8, 6.2, [{t: "SAMBALNYA CUMA "}, {t: "3.000,", k: 1}, {t: " YANG BELI SAMPAI "}, {t: "LARI.", k: 1}]],
  [6.2, 10.2, [{t: "SEUJUNG SENDOK, LEVEL PEDASNYA "}, {t: "10.", k: 1}]],
  [10.2, 14.2, [{t: "DIMAS SOK BERANI. "}, {t: "“LEVEL 10? KECIL.”", k: 1}]],
  [14.2, 17.2, [{t: "SATU SENDOK MASUK, WAJAHNYA "}, {t: "TERBAKAR!", k: 1}]],
  [17.2, 20.2, [{t: "DIMAS "}, {t: "LARI", k: 1}, {t: " KE WARUNG ES KELAPA SEBERANG."}]],
  [20.2, 25.0, [{t: "ES KELAPA 5.000 NAIK JADI "}, {t: "8.000.", k: 1}]],
  [25.0, 29.2, [{t: "ANTREAN KEPEDESAN "}, {t: "MAKIN PANJANG.", k: 1}]],
  [29.2, 35.0, [{t: "PAKET SAMBAL + PENAWAR, CUMA "}, {t: "10.000.", k: 1}]],
  [35.0, 38.2, [{t: "“SAMBALMU YANG BIKIN ORANG "}, {t: "LARI", k: 1}, {t: " KE SINI!”"}]],
  [38.2, 42.2, [{t: "“MAKANYA KITA "}, {t: "BAGI HASIL,", k: 1}, {t: " BIM.”"}]],
  [42.2, 47.2, [{t: "DUA WARUNG, "}, {t: "SATU PAKET.", k: 1}, {t: " KEPEDESAN? ADA PENAWAR."}]],
  [47.2, 50.0, [{t: "BESOKNYA DIMAS KEMBALI, PESAN "}, {t: "LEVEL 10", k: 1}, {t: " LAGI."}]],
  [50.0, 53.0, [{t: "“NGGAK "}, {t: "KAPOK,", k: 1}, {t: " MAS?”"}]],
  [53.0, 57.5, [{t: "“KAPOKNYA BESOK, BANG. ESNYA SEKALIAN "}, {t: "DUA.”", k: 1}]],
];

function Sfx({x, y, text, t, from, color = "#ffd21f", size = 62}) {
  const p = (t - from) / 0.35;
  if (p < 0 || p > 4) return null;
  const s = interpolate(Math.min(p, 1), [0, 0.6, 1], [0.3, 1.25, 1], ease);
  const o = p > 3.2 ? Math.max(0, 1 - (p - 3.2) / 0.8) : 1;
  return (
    <div style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(-6deg)`,
      fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: size, color, opacity: o, whiteSpace: "nowrap",
      textShadow: "4px 4px 0 #14100c,-4px 4px 0 #14100c,4px -4px 0 #14100c,-4px -4px 0 #14100c,0 8px 16px rgba(0,0,0,.4)"}}>
      {text}
    </div>
  );
}

const Coconut = ({x, y, s = 1}) => (
  <svg width={120 * s} height={150 * s} viewBox="-60 -90 120 150"
    style={{position: "absolute", left: x - 60 * s, top: y - 90 * s, overflow: "visible",
      filter: "drop-shadow(0 10px 10px rgba(40,20,5,0.35))"}}>
    <circle cx="0" cy="10" r="42" fill="#57a773" stroke="#1a1512" strokeWidth="7" />
    <path d="M0 -32 q8 -28 30 -36" fill="none" stroke="#2e7d32" strokeWidth="10" strokeLinecap="round" />
    <path d="M10 -28 L38 -86" stroke="#e11d48" strokeWidth="13" strokeLinecap="round" />
    <ellipse cx="-14" cy="-2" rx="12" ry="18" fill="#ffffff" opacity=".35" />
  </svg>
);

const Board = ({t, from}) => {
  const y = interpolate(t, [from, from + 0.9], [-340, 0], ease);
  return (
    <div style={{position: "absolute", left: 110, right: 110, top: 250 + y, background: "#fff7e6",
      border: "8px solid #1a1512", borderRadius: 22, padding: "22px 10px", textAlign: "center",
      fontFamily: "Arial, sans-serif", fontWeight: 900, boxShadow: "0 18px 30px rgba(40,20,5,.35)", transform: "rotate(-2deg)"}}>
      <div style={{fontSize: 52, color: "#b91c1c", lineHeight: 1.1}}>PAKET SAMBAL + PENAWAR</div>
      <div style={{fontSize: 58, color: "#14532d", lineHeight: 1.15}}>10.000 SAJA!</div>
    </div>
  );
};

const Lastri = (p) => <Char hijab="#7a4fa3" shirt="#8a5fb5" apron="#f3ead8" {...p} />;
const Dimas = (p) => <Char shirt="#2e9e6e" {...p} />;
const Bimo = (p) => <Char shirt="#e8873a" apron="#f3ead8" flip {...p} />;

export function HybridVideo() {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let variant = 1, from = 0, dur = 6.2, panDir = 1, kids = null;

  if (t < 6.2) { // hook: Lastri bangga, Dimas lari masuk kepedesan
    const runX = interpolate(t, [3.2, 6.2], [860, 205], ease);
    kids = <>
      <Lastri x={478} y={520 + bob(t, 5, 3)} s={1.06} expr="smug" arm="point" />
      <Dimas x={runX} y={660 + runBob(t)} s={.94} expr="spicy" arm="run" />
    </>;
  } else if (t < 10.2) { // seujung sendok level 10
    variant = 1; from = 6.2; dur = 4; panDir = -1;
    kids = <>
      <Lastri x={452} y={530 + bob(t, 5, 3)} s={1.1} expr="laugh" arm="point" />
      <Dimas x={185} y={650} s={.96} expr="shock" arm="hold" />
      <Sfx x={360} y={285} text="LEVEL 10!" t={t} from={8.6} color="#f97316" size={58} />
    </>;
  } else if (t < 14.2) { // Dimas sok berani
    variant = 1; from = 10.2; dur = 4;
    kids = <>
      <Lastri x={180} y={640} s={.92} expr="shock" arm="hold" />
      <Dimas x={505} y={545 + bob(t, 7, 4)} s={1.08} expr="smug" arm="wave" />
      <Sfx x={505} y={300} text="KECIL!" t={t} from={13.1} />
    </>;
  } else if (t < 17.2) { // wajah terbakar
    variant = 1; from = 14.2; dur = 3; panDir = -1;
    const shake = Math.sin(t * 40) * 7;
    kids = <>
      <Lastri x={175} y={650} s={.9} expr="shock" arm="hold" />
      <Dimas x={500 + shake} y={540} s={1.12} expr="spicy" arm="run" />
      <Sfx x={380} y={280} text="HUAAAH!" t={t} from={15.3} color="#f97316" size={70} />
    </>;
  } else if (t < 20.2) { // lari menyeberang gang
    variant = 2; from = 17.2; dur = 3;
    const x = interpolate(t, [17.2, 20.2], [170, 460], ease);
    kids = <>
      <Lastri x={140} y={700} s={.6} expr="laugh" arm="wave" />
      <Bimo x={585} y={700} s={.6} expr="shock" arm="point" />
      <Dimas x={x} y={745 + runBob(t)} s={.72} expr="spicy" arm="run" />
      <Sfx x={360} y={300} text="WUUUSH!" t={t} from={17.6} color="#7dd3fc" />
    </>;
  } else if (t < 25) { // es kelapa naik harga (senja close-up)
    variant = 3; from = 20.2; dur = 4.8; panDir = -1;
    kids = <>
      <Dimas x={205} y={610 + Math.abs(bob(t, 10, 9))} s={1.0} expr="spicy" arm="run" />
      <Bimo x={525} y={550 + bob(t, 5, 3.4)} s={.98} expr="laugh" arm="wave" />
      <Coconut x={330} y={900} s={1.15} />
      <Sfx x={520} y={300} text="NAIK!" t={t} from={23.2} />
    </>;
  } else if (t < 29.2) { // antrean kepedesan
    variant = 2; from = 25; dur = 4.2;
    const crowd = [
      [215, 790, "#ec4899", "#f9a8d4"], [335, 825, "#0ea5e9", null],
      [455, 790, "#8b5cf6", "#c4b5fd"], [275, 940, "#f59e0b", null], [405, 945, "#16a34a", null],
    ];
    kids = <>
      <Bimo x={600} y={690 + Math.sin(t * 9) * 7} s={.62} expr="shock" arm="wave" />
      {crowd.map(([x, y, c, hj], i) => (
        <Char key={i} x={x} y={y + Math.abs(bob(t + i, 13, 9))} s={.47} shirt={c} hijab={hj || undefined}
          expr="spicy" arm="run" flip={i % 2 === 0} />
      ))}
      <Sfx x={360} y={295} text="PEDAAAS!" t={t} from={26.1} color="#f97316" size={64} />
    </>;
  } else if (t < 35) { // papan paket
    variant = 2; from = 29.2; dur = 5.8; panDir = -1;
    kids = <>
      <Board t={t} from={30.3} />
      <Lastri x={175} y={730 + bob(t, 5, 3.6)} s={.66} expr="smug" arm="point" />
      <Bimo x={555} y={730} s={.66} expr="shock" arm="hold" />
      <Dimas x={365} y={860} s={.6} expr="spicy" arm="hold" />
      <Sfx x={360} y={205} text="BRAKK!" t={t} from={31.3} size={56} />
    </>;
  } else if (t < 38.2) { // Bimo protes
    variant = 2; from = 35; dur = 3.2;
    kids = <>
      <Lastri x={185} y={720} s={.68} expr="smile" arm="hold" />
      <Bimo x={515} y={690 + Math.sin(t * 12) * 8} s={.78} expr="spicy" arm="point" />
      <Sfx x={500} y={320} text="PROTES!" t={t} from={35.7} color="#f97316" />
    </>;
  } else if (t < 42.2) { // bagi hasil
    variant = 2; from = 38.2; dur = 4; panDir = -1;
    kids = <>
      <Lastri x={240} y={710 + bob(t, 5, 3.4)} s={.74} expr="laugh" arm="point" />
      <Bimo x={490} y={710 + bob(t + 1, 5, 3.4)} s={.74} expr="laugh" arm="point" />
      <Sfx x={365} y={330} text="DEAL!" t={t} from={41.1} color="#57d977" size={68} />
    </>;
  } else if (t < 47.2) { // dua warung satu paket
    variant = 2; from = 42.2; dur = 5;
    kids = <>
      <Lastri x={145} y={705 + bob(t, 5, 4)} s={.62} expr="laugh" arm="wave" />
      <Bimo x={580} y={705 + bob(t + 1, 5, 4)} s={.62} expr="laugh" arm="wave" />
      <Dimas x={362} y={800 + Math.abs(bob(t, 11, 8))} s={.68} expr="smile" arm="hold" />
      <Coconut x={480} y={950} s={1.0} />
    </>;
  } else if (t < 50) { // besoknya kembali
    variant = 1; from = 47.2; dur = 2.8; panDir = -1;
    const x = interpolate(t, [47.2, 49.6], [850, 215], ease);
    kids = <>
      <Lastri x={478} y={525 + bob(t, 5, 3)} s={1.04} expr="shock" arm="point" />
      <Dimas x={x} y={655 + runBob(t)} s={.95} expr="smile" arm="run" />
    </>;
  } else if (t < 53) { // nggak kapok?
    variant = 2; from = 50; dur = 3;
    kids = <>
      <Bimo x={530} y={700 + bob(t, 5, 3.6)} s={.74} expr="shock" arm="point" />
      <Dimas x={255} y={780} s={.68} expr="smug" arm="hold" />
      <Coconut x={420} y={940} s={1.05} />
    </>;
  } else { // punchline + end card
    variant = 2; from = 53; dur = 4.5; panDir = -1;
    const endP = interpolate(t, [57.5, 58.3], [0, 1], ease);
    kids = <>
      <Lastri x={140} y={715 + bob(t, 5, 4)} s={.62} expr="laugh" arm="wave" />
      <Dimas x={360} y={770 + bob(t, 6, 4.4)} s={.76} expr="laugh" arm="wave" />
      <Bimo x={585} y={715} s={.62} expr="shock" arm="hold" />
      <Coconut x={240} y={960} s={1.25} /><Coconut x={485} y={960} s={1.25} />
      <Sfx x={360} y={315} text="DUA!" t={t} from={55.1} color="#7dd3fc" size={72} />
      {endP > 0 && (
        <AbsoluteFill style={{background: `rgba(20,83,45,${0.9 * endP})`, alignItems: "center", justifyContent: "center",
          fontFamily: "Arial, sans-serif", fontWeight: 900, textAlign: "center",
          textShadow: "4px 4px 0 #14100c,-4px 4px 0 #14100c,4px -4px 0 #14100c,-4px -4px 0 #14100c"}}>
          <div style={{fontSize: 66, color: "#ffd21f", lineHeight: 1.15}}>SAMBAL BU LASTRI</div>
          <div style={{fontSize: 44, color: "#ffffff", lineHeight: 1.3, marginTop: 22}}>PEDASNYA NAMPOL,<br />PENAWARNYA SIAP.</div>
        </AbsoluteFill>
      )}
    </>;
  }

  const cap = CAPS.find(([a, b]) => t >= a && t < b);
  const capP = cap ? Math.min(1, (t - cap[0]) / 0.22) : 0;
  const capScale = interpolate(capP, [0, 0.7, 1], [0.82, 1.02, 1], ease);

  return (
    <AbsoluteFill>
      <HybridScene variant={variant} t={t} from={from} dur={dur} panDir={panDir}>
        {kids}
        {cap && t < 57.5 && (
          <div style={{position: "absolute", inset: 0, transform: `scale(${capScale})`, transformOrigin: "50% 92%"}}>
            <Caption parts={cap[2]} />
          </div>
        )}
      </HybridScene>
      <Audio src={staticFile("audio.mp3")} />
    </AbsoluteFill>
  );
}
