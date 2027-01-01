import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing} from "remotion";
import Matter from "matter-js";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";

export const DURATION_S = 68;
const FPS = 30;
const CAPTIONS = words.map((w) => ({text: " " + w.text, startMs: w.startMs, endMs: w.endMs, timestampMs: w.startMs, confidence: 1}));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = (x) => Easing.out(Easing.cubic)(clamp(x, 0, 1));
const lerp = (a, b, x) => a + (b - a) * x;

/* Fisika papan runtuh: simulasi Matter deterministik langkah tetap, disampling per frame */
const PLANK_SIM = (() => {
  const engine = Matter.Engine.create();
  engine.gravity.y = 1.6;
  const bodies = [];
  for (let i = 0; i < 7; i++) {
    const b = Matter.Bodies.rectangle(i * 86, 0, 78, 16, {frictionAir: 0.012});
    Matter.Body.setVelocity(b, {x: -1.5 + i * 0.45, y: 0.5 + (i % 3)});
    Matter.Body.setAngularVelocity(b, (i % 2 ? 1 : -1) * (0.02 + i * 0.006));
    bodies.push(b);
  }
  Matter.Composite.add(engine.world, bodies);
  const frames = [];
  for (let f = 0; f < 150; f++) {
    Matter.Engine.update(engine, 1000 / 60);
    Matter.Engine.update(engine, 1000 / 60);
    frames.push(bodies.map((b) => ({x: b.position.x - bodies[0].position.x * 0, dx: b.position.x, dy: b.position.y, a: b.angle})));
  }
  return frames;
})();

const SpeedLines = ({t, strong}) => (
  <g opacity={strong ? 0.9 : 0.55}>
    {Array.from({length: 26}).map((_, i) => {
      const off = (t * (strong ? 260 : 90) + i * 53) % 160;
      return <line key={i} x1={-80 + i * 34 - off} y1="1280" x2={180 + i * 34 - off} y2="0"
        stroke={i % 3 ? "#ffffff" : "#37f5c8"} strokeWidth={i % 4 ? 2 : 5} opacity={i % 3 ? 0.13 : 0.38} />;
    })}
  </g>
);

const Castle = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points="-160,300 -160,60 -110,60 -110,300" fill="#1b2a4d" stroke="#000" strokeWidth="7"/>
    <polygon points="-175,70 -135,-70 -95,70" fill="#5b21b6" stroke="#000" strokeWidth="7"/>
    <polygon points="-60,300 -60,-10 90,-10 90,300" fill="#24365e" stroke="#000" strokeWidth="7"/>
    <polygon points="-80,0 15,-170 110,0" fill="#7c3aed" stroke="#000" strokeWidth="7"/>
    <polygon points="90,300 90,80 150,80 150,300" fill="#1b2a4d" stroke="#000" strokeWidth="7"/>
    <polygon points="78,90 120,-30 162,90" fill="#5b21b6" stroke="#000" strokeWidth="7"/>
    <polygon points="-28,300 -28,180 15,140 58,180 58,300" fill="#0b1026" stroke="#37f5c8" strokeWidth="6"/>
    {[-135, -20, 35, 118].map((wx, i) => (
      <rect key={i} x={wx} y={70 + (i % 2) * 60} width="26" height="40" fill="#ffd23f" stroke="#000" strokeWidth="4"/>
    ))}
    <polygon points="15,-170 15,-225 62,-205 15,-188" fill="#37f5c8" stroke="#000" strokeWidth="4"/>
  </g>
);

const Island = ({x, y, s, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <polygon points="-230,0 230,0 120,150 20,230 -90,140" fill="#17265c" stroke="#000" strokeWidth="7"/>
    <polygon points="-230,0 230,0 190,34 -190,34" fill="#00a99a" stroke="#000" strokeWidth="6"/>
    <polygon points="-150,-8 -118,-105 -82,-8" fill="#37f5c8" stroke="#000" strokeWidth="6"/>
    <polygon points="120,-8 148,-80 178,-8" fill="#7c3aed" stroke="#000" strokeWidth="6"/>
  </g>
);

const Clouds = ({t, y = 1050}) => (
  <g fill="#e8f6ff">
    {Array.from({length: 7}).map((_, i) => {
      const cx = ((i * 173 + t * 22) % 900) - 90;
      return <g key={i} opacity={0.75}><ellipse cx={cx} cy={y + (i % 3) * 55} rx="115" ry="38"/>
        <ellipse cx={cx + 55} cy={y - 24 + (i % 3) * 55} rx="72" ry="34"/></g>;
    })}
  </g>
);

const Dragon = ({t, cx, cy, r}) => {
  const a = t * 1.5;
  const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.38;
  const flap = Math.sin(t * 14) * 26;
  return (
    <g>
      {Array.from({length: 9}).map((_, i) => {
        const aa = a - i * 0.14;
        return <circle key={i} cx={cx + Math.cos(aa) * r} cy={cy + Math.sin(aa) * r * 0.38}
          r={7 - i * 0.6} fill="#37f5c8" opacity={0.75 - i * 0.08}/>;
      })}
      <g transform={`translate(${x} ${y}) scale(${Math.cos(a) > 0 ? 1 : -1} 1)`}>
        <polygon points="-58,0 28,-16 58,4 20,24 -40,20" fill="#2563eb" stroke="#000" strokeWidth="6"/>
        <polygon points="-8,-12 -52,-58 -34,-8" fill="#7dd3fc" stroke="#000" strokeWidth="5"
          transform={`rotate(${flap} -8 -12)`}/>
        <polygon points="42,-8 82,-30 76,8 96,18 58,24" fill="#2563eb" stroke="#000" strokeWidth="6"/>
        <polygon points="58,-24 48,-52 72,-34" fill="#e8f6ff" stroke="#000" strokeWidth="4"/>
        <circle cx="66" cy="-4" r="7" fill="#ffd23f" stroke="#000" strokeWidth="3"/>
        <polygon points="-58,0 -104,-18 -92,12 -110,26" fill="#1d4ed8" stroke="#000" strokeWidth="5"/>
      </g>
    </g>
  );
};

/* Raka — desain sama persis avatar-gaya-1: spike runcing, rahang sudut, outline tebal, cel-shading, perisai bersudut */
const Raka = ({x, y, s = 1, run = 0, pose = "aksi", expr = "tekad", shield = "kayu", flip = false, glow = 0}) => {
  const bob = run ? Math.abs(Math.sin(run * 11)) * -16 : Math.sin(run * 2 + 1) * 4;
  const legA = run ? Math.sin(run * 11) * 46 : 0;
  const legB = run ? Math.sin(run * 11 + Math.PI) * 46 : 0;
  const plant = pose === "tancap";
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      {glow > 0 && <circle cx="150" cy="40" r={190 + glow * 60} fill="#39ff88" opacity={0.16 + glow * 0.15}/>}
      {/* kaki */}
      <polygon points={`-38,190 ${-95 + legA},${plant ? 400 : 425} -150,${plant ? 392 : 415} -88,165`}
        fill="#10182e" stroke="#000" strokeWidth="9"/>
      <polygon points={`38,190 ${105 + legB},${plant ? 400 : 415} 158,${plant ? 392 : 405} 82,165`}
        fill="#1b2a4d" stroke="#000" strokeWidth="9"/>
      <polygon points={`${-165 + legA},${plant ? 388 : 412} -62,${plant ? 398 : 422} -78,${plant ? 438 : 462} -195,${plant ? 428 : 452}`}
        fill="#e8f6ff" stroke="#000" strokeWidth="9"/>
      <polygon points={`${92 + legB},${plant ? 392 : 412} 190,${plant ? 378 : 398} 205,${plant ? 418 : 438} 108,${plant ? 432 : 452}`}
        fill="#e8f6ff" stroke="#000" strokeWidth="9"/>
      {/* badan jaket sudut */}
      <polygon points="-88,-118 82,-142 128,178 -72,205 -128,8" fill="#00a99a" stroke="#000" strokeWidth="10"/>
      <polygon points="0,-132 82,-142 128,178 22,192" fill="#007c78"/>
      <polygon points="-42,-118 34,-126 20,68 -38,76" fill="#f4fbff" stroke="#000" strokeWidth="7"/>
      <polygon points="-128,8 -72,205 -20,200 -58,-24" fill="#ffd23f" stroke="#000" strokeWidth="7"/>
      {/* lengan kiri mengepal */}
      {plant ? (
        <g>
          <polygon points="-82,-88 66,44 34,104 -108,-8" fill="#00a99a" stroke="#000" strokeWidth="10"/>
          <polygon points="42,34 118,58 104,128 40,124 18,82" fill="#ffc79a" stroke="#000" strokeWidth="9"/>
        </g>
      ) : (
        <g>
          <polygon points="-82,-88 -222,22 -188,86 -52,-2" fill="#00a99a" stroke="#000" strokeWidth="10"/>
          <polygon points="-268,12 -192,0 -166,66 -222,116 -278,78" fill="#ffc79a" stroke="#000" strokeWidth="9"/>
          <path d="M-252 38 L-196 34 M-248 64 L-192 60" stroke="#000" strokeWidth="7"/>
        </g>
      )}
      {/* perisai besar runcing */}
      <g transform={plant ? "translate(96 120) rotate(6)" : ""}>
        <polygon points="132,-198 288,-138 268,172 148,292 78,132 82,-118"
          fill={shield === "kristal" ? "#0e7a5f" : "#8a5a2b"} stroke="#000" strokeWidth="11"/>
        <polygon points="132,-198 288,-138 268,172 188,232 172,-158"
          fill={shield === "kristal" ? "#17b890" : "#b57a3a"}/>
        <path d="M172,-132 L202,-26 L168,40 L228,116 L192,214" fill="none" stroke="#39ff88" strokeWidth="15" strokeLinejoin="round"/>
        <path d="M202,-26 L258,-50 M168,40 L118,74" stroke="#39ff88" strokeWidth="10"/>
        <circle cx="182" cy="34" r="36" fill="#39ff88" stroke="#000" strokeWidth="8"/>
        {shield === "kristal" && <g fill="#a7f3d0" stroke="#000" strokeWidth="5">
          <polygon points="120,-190 152,-268 178,-182"/><polygon points="238,-150 292,-210 292,-118"/>
          <polygon points="96,120 40,66 118,44"/></g>}
      </g>
      {/* kepala rahang tajam */}
      <polygon points="-88,-338 78,-352 92,-198 18,-108 -68,-158 -102,-258" fill="#ffc79a" stroke="#000" strokeWidth="10"/>
      <polygon points="18,-348 92,-198 18,-108 4,-288" fill="#f0a878"/>
      <polygon points="-118,-288 -158,-438 -72,-362 -88,-508 0,-398 34,-532 74,-402 158,-492 108,-362 172,-398 98,-288 58,-372 14,-312 -32,-382 -72,-302"
        fill="#111827" stroke="#000" strokeWidth="10" strokeLinejoin="round"/>
      <polygon points="34,-532 74,-402 108,-362 58,-372 34,-438" fill="#37f5c8"/>
      {/* wajah */}
      {expr === "kaget" ? (
        <g>
          <circle cx="-38" cy="-242" r="17" fill="#fff" stroke="#000" strokeWidth="6"/>
          <circle cx="48" cy="-242" r="17" fill="#fff" stroke="#000" strokeWidth="6"/>
          <circle cx="-38" cy="-240" r="7" fill="#00c853"/><circle cx="48" cy="-240" r="7" fill="#00c853"/>
          <ellipse cx="4" cy="-152" rx="20" ry="27" fill="#7c2d12" stroke="#000" strokeWidth="6"/>
          <path d="M-72 -286 L-8 -300 M84 -286 L18 -300" stroke="#000" strokeWidth="11" strokeLinecap="round"/>
        </g>
      ) : expr === "senyum" ? (
        <g>
          <polygon points="-72,-248 -12,-262 -16,-236 -68,-228" fill="#fff" stroke="#000" strokeWidth="6"/>
          <polygon points="24,-260 78,-248 68,-226 26,-234" fill="#fff" stroke="#000" strokeWidth="6"/>
          <circle cx="-38" cy="-244" r="11" fill="#00c853"/><circle cx="50" cy="-244" r="11" fill="#00c853"/>
          <path d="M-80 -272 L-6 -290 M84 -272 L16 -288" stroke="#000" strokeWidth="12" strokeLinecap="round"/>
          <path d="M-34 -158 Q6 -126 48 -160" fill="none" stroke="#000" strokeWidth="9" strokeLinecap="round"/>
        </g>
      ) : (
        <g>
          <polygon points="-72,-248 -12,-262 -16,-236 -68,-228" fill="#fff" stroke="#000" strokeWidth="6"/>
          <polygon points="24,-260 78,-248 68,-226 26,-234" fill="#fff" stroke="#000" strokeWidth="6"/>
          <circle cx="-38" cy="-244" r="11" fill="#00c853"/><circle cx="50" cy="-244" r="11" fill="#00c853"/>
          <path d="M-80 -270 L-6 -288 M84 -270 L16 -286" stroke="#000" strokeWidth="13" strokeLinecap="round"/>
          <polygon points="-40,-156 46,-160 30,-132 -24,-134" fill="#fff" stroke="#000" strokeWidth="6"/>
          <path d="M-14 -158 L-14 -136 M14 -159 L14 -135" stroke="#000" strokeWidth="4"/>
        </g>
      )}
      <path d="M4 -198 L-10 -172 L14 -168" fill="none" stroke="#000" strokeWidth="6"/>
    </g>
  );
};

const Friend = ({x, y, s = 0.72, hair = "#ff7ab6", cloth = "#7c3aed", run = 0, hold = false, flip = false}) => {
  const bob = run ? Math.abs(Math.sin(run * 11 + 2)) * -13 : Math.sin(run * 2) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <polygon points="-34,180 -78,408 -128,398 -72,158" fill="#1b2a4d" stroke="#000" strokeWidth="9"/>
      <polygon points="34,180 92,398 142,388 70,158" fill="#10182e" stroke="#000" strokeWidth="9"/>
      <polygon points="-148,394 -52,406 -66,442 -168,430" fill="#fff" stroke="#000" strokeWidth="8"/>
      <polygon points="80,390 172,378 184,414 94,428" fill="#fff" stroke="#000" strokeWidth="8"/>
      <polygon points="-82,-108 78,-128 116,172 -66,196 -118,0" fill={cloth} stroke="#000" strokeWidth="10"/>
      <polygon points="0,-120 78,-128 116,172 18,184" fill="#000" opacity="0.22"/>
      {hold ? (
        <g>
          <polygon points="-76,-80 -190,-190 -140,-232 -40,-128" fill={cloth} stroke="#000" strokeWidth="9"/>
          <circle cx="-168" cy="-216" r="34" fill="#ffc79a" stroke="#000" strokeWidth="8"/>
          <polygon points="72,-84 176,-176 222,-132 112,-34" fill={cloth} stroke="#000" strokeWidth="9"/>
          <circle cx="202" cy="-158" r="34" fill="#ffc79a" stroke="#000" strokeWidth="8"/>
        </g>
      ) : (
        <g>
          <polygon points="-76,-80 -196,28 -160,88 -44,-4" fill={cloth} stroke="#000" strokeWidth="9"/>
          <circle cx="-182" cy="62" r="32" fill="#ffc79a" stroke="#000" strokeWidth="8"/>
          <polygon points="72,-84 178,6 146,66 52,-8" fill={cloth} stroke="#000" strokeWidth="9"/>
          <circle cx="166" cy="40" r="32" fill="#ffc79a" stroke="#000" strokeWidth="8"/>
        </g>
      )}
      <polygon points="-80,-322 72,-336 86,-190 14,-104 -62,-150 -94,-246" fill="#ffd9b3" stroke="#000" strokeWidth="10"/>
      <polygon points="-112,-272 -138,-420 -58,-348 -66,-486 14,-386 44,-512 76,-392 150,-470 104,-348 162,-382 92,-272 52,-356 10,-300 -30,-368 -66,-290"
        fill={hair} stroke="#000" strokeWidth="10" strokeLinejoin="round"/>
      <circle cx="-104" cy="-392" r="42" fill={hair} stroke="#000" strokeWidth="8"/>
      <circle cx="112" cy="-392" r="42" fill={hair} stroke="#000" strokeWidth="8"/>
      <polygon points="-64,-236 -10,-248 -14,-224 -60,-218" fill="#fff" stroke="#000" strokeWidth="6"/>
      <polygon points="22,-248 70,-236 60,-216 24,-222" fill="#fff" stroke="#000" strokeWidth="6"/>
      <circle cx="-34" cy="-232" r="10" fill="#111827"/><circle cx="44" cy="-232" r="10" fill="#111827"/>
      <path d="M-70 -258 L-4 -274 M76 -258 L14 -272" stroke="#000" strokeWidth="11" strokeLinecap="round"/>
      {hold
        ? <ellipse cx="2" cy="-146" rx="17" ry="23" fill="#7c2d12" stroke="#000" strokeWidth="6"/>
        : <path d="M-28 -150 Q4 -124 38 -152" fill="none" stroke="#000" strokeWidth="8" strokeLinecap="round"/>}
    </g>
  );
};

const Bridge = ({t, broken = 0, roots = 0, y = 880}) => {
  const fallStart = 29.5;
  const simF = clamp(Math.floor((t - fallStart) * FPS), 0, PLANK_SIM.length - 1);
  return (
    <g>
      <path d={`M-20 ${y - 150} Q360 ${y - 60} 740 ${y - 150}`} fill="none" stroke="#f4fbff" strokeWidth="9"/>
      <path d={`M-20 ${y + 26} Q360 ${y + 96} 740 ${y + 26}`} fill="none" stroke="#8a5a2b" strokeWidth="12"/>
      {Array.from({length: 9}).map((_, i) => {
        const px = 18 + i * 84;
        const py = y + Math.sin((i / 8) * Math.PI) * 44;
        const isBroken = broken && i >= 3 && i <= 6;
        let dx = 0, dy = 0, ang = (i - 4) * 2.2, op = 1;
        if (isBroken && t >= fallStart) {
          const s = PLANK_SIM[simF][i - 3];
          dx = s.dx - (i - 3) * 86; dy = s.dy * 2.4; ang += s.a * 57;
          op = clamp(1.4 - dy / 620, 0, 1);
        }
        const rootLift = roots && isBroken ? ease(seg(t, 40, 44.5)) : 0;
        dy = lerp(dy, 0, rootLift); ang = lerp(ang, (i - 4) * 2.2, rootLift); op = Math.max(op, rootLift);
        return (
          <g key={i} opacity={op} transform={`translate(${px + dx} ${py + dy}) rotate(${ang})`}>
            <rect x="-40" y="-11" width="80" height="22" fill={roots && isBroken ? "#0e7a5f" : "#b57a3a"}
              stroke="#000" strokeWidth="6"/>
            <line x1="-40" y1="0" x2="40" y2="0" stroke="#000" strokeWidth="3" opacity="0.5"/>
          </g>
        );
      })}
      {roots > 0 && (
        <g fill="none" stroke="#39ff88" strokeLinecap="round">
          {Array.from({length: 6}).map((_, i) => {
            const p = ease(seg(t, 39.5 + i * 0.5, 43.5 + i * 0.5));
            const x2 = 90 + i * 108;
            return <path key={i} d={`M360 ${y - 130} Q${(360 + x2) / 2} ${y + 30} ${lerp(360, x2, p)} ${lerp(y - 130, y + 38, p)}`}
              strokeWidth={9 - i} opacity={0.9}/>;
          })}
          {Array.from({length: 10}).map((_, i) => {
            const p = ease(seg(t, 43 + i * 0.35, 46 + i * 0.35));
            return p > 0 ? <polygon key={`l${i}`}
              points={`${70 + i * 64},${y + 6} ${88 + i * 64},${y - 44 * p} ${106 + i * 64},${y + 6}`}
              fill="#39ff88" stroke="#000" strokeWidth="4"/> : null;
          })}
        </g>
      )}
      {[60, 200, 520, 660].map((px, i) => (
        <line key={i} x1={px} y1={y - 128 + Math.abs(px - 360) * 0.12} x2={px} y2={y + 30}
          stroke="#f4fbff" strokeWidth="6"/>
      ))}
    </g>
  );
};

const Sfx = ({t, at, text, x, y, color = "#ffd23f", size = 92}) => {
  const p = seg(t, at, at + 0.22);
  if (t < at || t > at + 1.5) return null;
  const s = 0.4 + ease(p) * 0.75;
  return (
    <div style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-7deg) scale(${s})`,
      fontFamily: "Arial Black, Arial, sans-serif", fontSize: size, color,
      WebkitTextStroke: "4px #000", textShadow: "7px 7px 0 #000", letterSpacing: 1, whiteSpace: "nowrap"}}>
      {text}
    </div>
  );
};

const Title = ({t}) => {
  const p = ease(seg(t, 0.2, 1.1));
  if (t > 7.6) return null;
  return (
    <div style={{position: "absolute", left: 0, right: 0, top: 74, textAlign: "center",
      opacity: p, transform: `translateY(${(1 - p) * -46}px) scale(${0.85 + p * 0.15})`,
      fontFamily: "Arial Black, Arial, sans-serif"}}>
      <div style={{fontSize: 63, color: "#fff", WebkitTextStroke: "3px #000", textShadow: "6px 6px 0 #000", lineHeight: 1.02}}>
        PERISAI RETAK
      </div>
      <div style={{fontSize: 50, color: "#39ff88", WebkitTextStroke: "3px #000", textShadow: "5px 5px 0 #000"}}>
        BABAK 2
      </div>
      <div style={{fontSize: 27, color: "#ffd23f", fontWeight: 900, textShadow: "3px 3px 0 #000", marginTop: 8}}>
        JEMBATAN AWAN
      </div>
    </div>
  );
};

export const PerisaiRetakBabak2 = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shake = t >= 27 && t < 34 ? Math.sin(t * 47) * 9 : t >= 34 && t < 36 ? Math.sin(t * 40) * 5 : 0;
  const scene = t < 8 ? 0 : t < 15 ? 1 : t < 20 ? 2 : t < 27 ? 3 : t < 34 ? 4 : t < 45 ? 5 : t < 53 ? 6 : 7;
  const cut = [0, 8, 15, 20, 27, 34, 45, 53][scene];
  const cutP = ease(seg(t, cut, cut + 0.32));

  return (
    <AbsoluteFill style={{background: "linear-gradient(165deg,#0b1026 0%,#17265c 52%,#3b1163 100%)", overflow: "hidden"}}>
      <Audio src={staticFile("audio.mp3")} />
      <svg width="720" height="1280" viewBox="0 0 720 1280"
        style={{transform: `translate(${shake}px, ${Math.abs(shake) * 0.5}px) scale(${1.04 - cutP * 0.04})`}}>
        <SpeedLines t={t} strong={scene >= 3 && scene <= 5} />
        <circle cx="600" cy="170" r="72" fill="#ffd23f" stroke="#000" strokeWidth="7" opacity="0.92"/>
        {scene === 0 && (
          <g>
            <Castle x={470} y={330} s={1.05} />
            <Island x={120} y={900} s={0.95} />
            <Island x={620} y={905} s={0.8} flip />
            <Bridge t={t} y={872} />
            <Dragon t={t} cx={430} cy={250} r={170} />
            <Raka x={255} y={560} s={0.66} run={t} expr="tekad" glow={0.4 + Math.sin(t * 4) * 0.3} />
            <Friend x={105} y={640} s={0.5} run={t} />
            <Friend x={410} y={655} s={0.48} hair="#f97316" cloth="#b45309" run={t} />
          </g>
        )}
        {scene === 1 && (
          <g>
            <Castle x={585} y={430} s={0.72} />
            <Island x={360} y={1010} s={1.25} />
            <Dragon t={t} cx={360} cy={205} r={230} />
            <Raka x={330} y={600} s={0.92} run={t} expr={t < 11.5 ? "tekad" : "kaget"}
              glow={0.5 + Math.sin(t * 5.2) * 0.45} />
          </g>
        )}
        {scene === 2 && (
          <g>
            <Castle x={560} y={390} s={0.8} />
            <Island x={130} y={920} s={0.95} />
            <Bridge t={t} y={890} />
            <Friend x={150} y={590} s={0.68} run={t} />
            <Raka x={lerp(360, 455, ease(seg(t, 19, 20)))} y={565} s={0.72} run={t >= 19 ? t : 0} expr="tekad" glow={0.35} />
            <Dragon t={t} cx={420} cy={230} r={185} />
          </g>
        )}
        {(scene === 3 || scene === 4) && (
          <g>
            <Castle x={600} y={410} s={0.78} />
            <Island x={80} y={920} s={0.85} />
            <Island x={655} y={925} s={0.75} flip />
            <Bridge t={t} y={885} broken={scene === 4 ? 1 : 0} />
            <Dragon t={t} cx={360} cy={240} r={215} />
            {scene === 3 ? (
              <g>
                <Raka x={lerp(105, 405, ease(seg(t, 20, 27)))} y={548} s={0.7} run={t} expr="tekad" glow={0.3} />
                <Friend x={lerp(20, 250, ease(seg(t, 20.6, 27)))} y={600} s={0.55} run={t} />
                <Friend x={lerp(-70, 140, ease(seg(t, 21.2, 27)))} y={612} s={0.52} hair="#f97316" cloth="#b45309" run={t} />
              </g>
            ) : (
              <g>
                <Raka x={300} y={540} s={0.72} run={0} expr="kaget" glow={0.55} />
                <Friend x={505} y={585} s={0.56} hold run={0} />
                <Friend x={618} y={600} s={0.53} hair="#f97316" cloth="#b45309" hold run={0} />
                {Array.from({length: 14}).map((_, i) => {
                  const lx = ((i * 97 + t * 620) % 820) - 60;
                  return <line key={i} x1={lx} y1={180 + i * 58} x2={lx + 130} y2={158 + i * 58}
                    stroke="#a5f3fc" strokeWidth="6" opacity="0.75"/>;
                })}
              </g>
            )}
          </g>
        )}
        {scene === 5 && (
          <g>
            <Castle x={600} y={410} s={0.78} />
            <Island x={80} y={920} s={0.85} />
            <Island x={655} y={925} s={0.75} flip />
            <Bridge t={t} y={885} broken={1} roots={t >= 39.5 ? 1 : 0} />
            <Dragon t={t} cx={360} cy={225} r={205} />
            <Raka x={300} y={t < 36 ? 540 : 560} s={0.74} run={0}
              pose={t >= 35.2 ? "tancap" : "aksi"} expr="tekad"
              glow={t < 38 ? 0.5 : 0.8 + Math.sin(t * 6) * 0.35} />
            <Friend x={520} y={592} s={0.55} hold={t < 42} run={0} />
            <Friend x={628} y={606} s={0.52} hair="#f97316" cloth="#b45309" hold={t < 42} run={0} />
          </g>
        )}
        {scene === 6 && (
          <g>
            <Castle x={575} y={395} s={0.85} />
            <Island x={90} y={920} s={0.9} />
            <Island x={650} y={920} s={0.8} flip />
            <Bridge t={t} y={885} broken={1} roots={1} />
            <Dragon t={t} cx={360} cy={220} r={220} />
            <Raka x={lerp(250, 470, ease(seg(t, 45, 53)))} y={545} s={0.72} run={t}
              expr="senyum" shield={t >= 47.5 ? "kristal" : "kayu"} glow={0.75} />
            <Friend x={lerp(105, 315, ease(seg(t, 45.6, 53)))} y={598} s={0.56} run={t} />
            <Friend x={lerp(0, 190, ease(seg(t, 46.2, 53)))} y={610} s={0.53} hair="#f97316" cloth="#b45309" run={t} />
          </g>
        )}
        {scene === 7 && (
          <g>
            <Castle x={360} y={300} s={1.35} />
            <Island x={360} y={1025} s={1.35} />
            <Dragon t={t} cx={360} cy={190} r={250} />
            <Raka x={300} y={590} s={0.78} run={0} expr="senyum" shield="kristal" glow={0.65} />
            <Friend x={105} y={650} s={0.58} run={0} />
            <Friend x={545} y={655} s={0.55} hair="#f97316" cloth="#b45309" run={0} />
            {t >= 57 && (
              <g opacity={ease(seg(t, 57, 58.2))}>
                <rect x="62" y="150" width="596" height="150" fill="#0b1026" stroke="#39ff88" strokeWidth="7"/>
                <text x="360" y="212" textAnchor="middle" fontFamily="Arial Black, Arial" fontSize="37" fill="#ffffff">
                  YANG TERKUAT BUKAN YANG
                </text>
                <text x="360" y="262" textAnchor="middle" fontFamily="Arial Black, Arial" fontSize="37" fill="#39ff88">
                  TIDAK PERNAH RETAK
                </text>
              </g>
            )}
          </g>
        )}
        <Clouds t={t} y={scene === 7 ? 1120 : 1060} />
      </svg>
      <Title t={t} />
      <Sfx t={t} at={21.2} text="KREK!" x={360} y={330} />
      <Sfx t={t} at={29.2} text="WUUUSH!" x={360} y={300} color="#a5f3fc" size={84} />
      <Sfx t={t} at={30.6} text="BRAKK!" x={360} y={430} color="#ff5a3c" />
      <Sfx t={t} at={35.9} text="GREP!" x={430} y={360} color="#39ff88" />
      <Sfx t={t} at={48.2} text="EVOLUSI!" x={360} y={300} color="#39ff88" size={84} />
      {t >= 64.6 && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 205, textAlign: "center",
          fontFamily: "Arial Black, Arial, sans-serif", fontSize: 54, color: "#ffd23f",
          WebkitTextStroke: "3px #000", textShadow: "5px 5px 0 #000",
          opacity: ease(seg(t, 64.6, 65.4)), background: "rgba(11,16,38,0.82)", padding: "10px 0"}}>
          BABAK 3...?
        </div>
      )}
      <div style={{position: "absolute", left: 36, right: 36, bottom: 86}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={50} activeColor="#39ff88" />
      </div>
    </AbsoluteFill>
  );
};
