import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing} from "remotion";
import {Caption, Steam, Char, Awning, Sign, Jars, Counter, Bowl, Lamps, Sky} from "./Design.jsx";

const OUT = "#1d1a16";
const FONT = "'Noto Sans','DejaVu Sans',sans-serif";
export const FPS = 30, DUR = 60;

// caption frasa: [mulai, selesai, baris1 kuning, baris2 putih]
const CAPS = [
  [0.8, 6.2, "SAMBALNYA CUMA 3.000,", "YANG BELI SAMPAI LARI."],
  [6.2, 10.2, "SEUJUNG SENDOK,", "LEVEL PEDASNYA 10."],
  [10.2, 14.2, "DIMAS SOK BERANI.", "“LEVEL 10? KECIL.”"],
  [14.2, 17.2, "SATU SENDOK MASUK,", "WAJAHNYA TERBAKAR!"],
  [17.2, 20.2, "DIMAS LARI KE WARUNG", "ES KELAPA SEBERANG."],
  [20.2, 25.0, "ES KELAPA 5.000", "NAIK JADI 8.000."],
  [25.0, 29.2, "ANTREAN KEPEDESAN", "MAKIN PANJANG."],
  [29.2, 35.0, "PAKET SAMBAL + PENAWAR,", "CUMA 10.000."],
  [35.0, 38.2, "“SAMBALMU YANG BIKIN", "ORANG LARI KE SINI!”"],
  [38.2, 42.2, "“MAKANYA KITA", "BAGI HASIL, BIM.”"],
  [42.2, 47.2, "DUA WARUNG, SATU PAKET.", "KEPEDESAN? ADA PENAWAR."],
  [47.2, 50.0, "BESOKNYA DIMAS KEMBALI,", "PESAN LEVEL 10 LAGI."],
  [50.0, 53.0, "“NGGAK KAPOK, MAS?”", ""],
  [53.0, 57.5, "“KAPOKNYA BESOK, BANG.", "ESNYA SEKALIAN DUA.”"],
];

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"};
const ease = {...clamp, easing: Easing.out(Easing.cubic)};

// kamera handheld: push-in + pan + roll kecil per adegan
const Cam = ({t, from, children, zoom = 1.12, panX = 26, roll = 1.1}) => {
  const p = Math.min(1, Math.max(0, (t - from) / 4));
  const s = interpolate(p, [0, 1], [1.02, zoom], ease);
  const x = interpolate(p, [0, 1], [-panX / 2, panX / 2], ease) + Math.sin(t * 2.1) * 4;
  const y = Math.sin(t * 1.7 + 1) * 5;
  const r = Math.sin(t * 0.9) * roll;
  return (
    <g transform={`translate(${360 + x} ${640 + y}) rotate(${r}) scale(${s}) translate(-360 -640)`}>
      {children}
    </g>
  );
};

const Fire = ({x, y, s = 1, t}) => {
  const f = 1 + Math.sin(t * 14) * 0.13;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * f} ${s * (2 - f)})`}>
      <path d="M0 -70 Q46 -8 28 38 Q13 72 -15 56 Q-48 38 -33 -9 Q-20 -42 0 -70 Z"
            fill="#f97316" stroke={OUT} strokeWidth="6" strokeLinejoin="round" />
      <path d="M0 -28 Q22 4 11 33 Q0 52 -13 35 Q-24 9 0 -28 Z" fill="#fbbf24" />
    </g>
  );
};

const Coconut = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="0" r="34" fill="#57a773" stroke={OUT} strokeWidth="6" />
    <path d="M0 -34 q6 -24 24 -30" fill="none" stroke="#2e7d32" strokeWidth="9" strokeLinecap="round" />
    <path d="M8 -30 L30 -78" stroke="#e11d48" strokeWidth="12" strokeLinecap="round" />
  </g>
);

const Sfx = ({x, y, text, t, from, color = "#ffd23f", size = 54}) => {
  const p = (t - from) / 0.35;
  if (p < 0 || p > 4) return null;
  const s = interpolate(Math.min(p, 1), [0, 0.6, 1], [0.3, 1.25, 1], ease);
  const o = p > 3.2 ? Math.max(0, 1 - (p - 3.2) / 0.8) : 1;
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={size}
          fill={color} stroke={OUT} strokeWidth="9" paintOrder="stroke" opacity={o}
          transform={`translate(${x} ${y}) scale(${s}) rotate(-6) translate(${-x} ${-y})`}>{text}</text>
  );
};

// latar warung sambal (pagi)
const WarungSambal = ({t}) => (
  <>
    <Sky top="#8fd3f4" mid="#cdeffd" bot="#fdf3d8" />
    <circle cx="624" cy="104" r="52" fill="#ffd23f" stroke={OUT} strokeWidth="6" />
    <g fill="#fff" opacity="0.92">
      <ellipse cx={130 + Math.sin(t * 0.3) * 14} cy="110" rx="86" ry="30" />
      <ellipse cx="470" cy="70" rx="70" ry="24" />
    </g>
    <path d="M-10 300 L730 252 L730 940 L-10 990 Z" fill="#1f7a6d" stroke={OUT} strokeWidth="7" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${60 + i * 118} 292 L${60 + i * 118} 972`} stroke="#14554c" strokeWidth="9" />
    ))}
    <Awning x={-30} y={196} w={780} c1="#d64533" c2="#fff3e0" />
    <Sign x={176} y={318} w={368} h={96} bg="#14532d" fs={40}
          lines={[{t: "SAMBAL BU LASTRI"}, {t: "PEDASNYA NAMPOL!", c: "#ffd23f"}]} />
    <Jars x={56} y={478} n={6} /><Jars x={392} y={462} n={5} />
    <Lamps y={452} n={5} />
  </>
);

// latar gang dua warung
const Gang = ({t, banner = false}) => (
  <>
    <Sky top="#5db9ec" mid="#aee3fb" bot="#fff2cf" />
    <circle cx="96" cy="92" r="44" fill="#ffd23f" stroke={OUT} strokeWidth="6" />
    <g fill="#fff" opacity="0.95"><ellipse cx="330" cy="86" rx="92" ry="28" /><ellipse cx="590" cy="130" rx="78" ry="25" /></g>
    <g stroke={OUT} strokeWidth="6">
      <rect x="286" y="238" width="66" height="190" fill="#f4a261" />
      <rect x="360" y="196" width="58" height="232" fill="#e76f51" />
      <rect x="424" y="256" width="62" height="172" fill="#f2cc8f" />
    </g>
    <g fill="#2e7d32" stroke={OUT} strokeWidth="6"><circle cx="338" cy="300" r="52" /><circle cx="392" cy="268" r="44" /></g>
    <path d="M238 1280 L330 560 L404 560 L512 1280 Z" fill="#8d99ae" stroke={OUT} strokeWidth="7" />
    <path d="M368 1280 L366 600" stroke="#fff" strokeWidth="10" strokeDasharray="42 34" />
    <path d="M-10 470 L322 540 L322 1280 L-10 1280 Z" fill="#1f7a6d" stroke={OUT} strokeWidth="7" />
    <Awning x={-36} y={392} w={372} c1="#d64533" c2="#fff3e0" />
    <Sign x={26} y={512} w={252} h={82} bg="#14532d" fs={31} lines={[{t: "SAMBAL"}, {t: "BU LASTRI", c: "#ffd23f"}]} />
    <Jars x={40} y={646} n={4} />
    <path d="M730 470 L408 540 L408 1280 L730 1280 Z" fill="#b45309" stroke={OUT} strokeWidth="7" />
    <Awning x={388} y={392} w={372} c1="#2563eb" c2="#e0f2fe" />
    <Sign x={446} y={512} w={252} h={82} bg="#0c4a6e" fs={31} lines={[{t: "ES KELAPA"}, {t: "PAK BIMO", c: "#7dd3fc"}]} />
    {[0, 1, 2, 3].map((i) => <Coconut key={i} x={492 + i * 56} y={676} s={0.72} />)}
    {banner && (
      <g>
        <path d="M60 300 Q360 356 660 300 L660 392 Q360 448 60 392 Z" fill="#fff7e6" stroke={OUT} strokeWidth="7" />
        <text x="360" y="362" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="37" fill="#b91c1c">
          PAKET SAMBAL + PENAWAR
        </text>
        <text x="360" y="412" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="35" fill="#14532d">
          10.000 SAJA!
        </text>
      </g>
    )}
  </>
);

const bob = (t, a = 6, f = 5) => Math.sin(t * f) * a;

export const Video = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let scene = null;

  if (t < 6.2) { // hook
    const runX = interpolate(t, [3.4, 6.2], [780, 430], ease);
    scene = (<Cam t={t} from={0} zoom={1.14}>
      <WarungSambal t={t} />
      <Char x={238} y={618 + bob(t, 4, 3)} s={1.06} shirt="#7c3aed" hijab="#a855f7" armR={46} armL={-14} />
      <Char x={runX} y={640 + Math.abs(bob(t, 16, 11))} s={0.98} shirt="#16a34a" expr="pedas" armR={64} armL={-64} flip />
      <Counter y={948} /><Bowl x={300} y={952} s={1.25} /><Steam x={300} y={916} s={1.15} />
      <Sign x={36} y={986} w={216} h={74} bg="#fff7e6" fs={30} lines={[{t: "SAMBAL", c: "#b91c1c"}, {t: "3.000", c: "#14532d"}]} />
    </Cam>);
  } else if (t < 10.2) { // seujung sendok level 10
    const spoon = interpolate(t, [7.6, 9.4], [0, 1], ease);
    scene = (<Cam t={t} from={6.2} zoom={1.18} panX={-30}>
      <WarungSambal t={t} />
      <Char x={250} y={610 + bob(t, 4, 3)} s={1.12} shirt="#7c3aed" hijab="#a855f7" armR={58} />
      <g transform={`translate(${430 + spoon * 60} ${700 - spoon * 90}) rotate(${-18 + spoon * 10})`}>
        <path d="M0 0 L120 44" stroke="#5b3a1a" strokeWidth="13" strokeLinecap="round" />
        <ellipse cx="-16" cy="-6" rx="34" ry="20" fill="#d64533" stroke={OUT} strokeWidth="6" />
        <circle cx="-24" cy="-12" r="7" fill="#ffd23f" />
      </g>
      <Sign x={430} y={430} w={240} h={110} bg="#450a0a" fs={36}
            lines={[{t: "LEVEL"}, {t: "PEDAS 10", c: "#fbbf24"}]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${452 + i * 44} 574 q10 -22 0 -40 q-10 18 0 40`} fill="#f97316" stroke={OUT} strokeWidth="4"
              opacity={interpolate(t, [8 + i * 0.3, 8.4 + i * 0.3], [0, 1], clamp)} />
      ))}
      <Counter y={948} /><Bowl x={300} y={952} s={1.3} /><Steam x={300} y={912} s={1.25} />
    </Cam>);
  } else if (t < 14.2) { // Dimas sok berani
    scene = (<Cam t={t} from={10.2} zoom={1.16}>
      <WarungSambal t={t} />
      <Char x={220} y={630} s={0.95} shirt="#7c3aed" hijab="#a855f7" expr="kaget" />
      <Char x={500} y={600 + bob(t, 7, 4)} s={1.18} shirt="#16a34a" expr="smile" armR={72} armL={-72} flip />
      <Counter y={948} /><Bowl x={470} y={946} s={1.2} /><Steam x={470} y={910} />
      <Sfx x={500} y={330} text="KECIL!" t={t} from={13.2} />
    </Cam>);
  } else if (t < 17.2) { // terbakar
    const shake = Math.sin(t * 40) * 5;
    scene = (<Cam t={t} from={14.2} zoom={1.22} roll={2}>
      <WarungSambal t={t} />
      <Char x={210} y={640} s={0.92} shirt="#7c3aed" hijab="#a855f7" expr="kaget" />
      <g transform={`translate(${shake} 0)`}>
        <Char x={500} y={596} s={1.22} shirt="#16a34a" expr="pedas" armR={76} armL={-76} flip />
      </g>
      <Fire x={500} y={398} s={1.15} t={t} />
      <Counter y={948} /><Bowl x={470} y={946} s={1.2} />
      <Sfx x={360} y={300} text="HUAAAH!" t={t} from={15.4} color="#f97316" size={64} />
    </Cam>);
  } else if (t < 20.2) { // lari menyeberang
    const p = interpolate(t, [17.2, 20.2], [0, 1], ease);
    const x = interpolate(p, [0, 1], [170, 540]);
    const y = interpolate(p, [0, 1], [800, 880]) - Math.abs(Math.sin(t * 11)) * 26;
    scene = (<Cam t={t} from={17.2} zoom={1.1} panX={40}>
      <Gang t={t} />
      <Char x={158} y={742} s={0.82} shirt="#7c3aed" hijab="#a855f7" armR={40} />
      <Char x={578} y={742} s={0.82} shirt="#f59e0b" hair="#3a2a18" flip armR={-38} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x - 90 - i * 44} ${y + 60 + i * 46} h64`} stroke="#fff" strokeWidth="11"
              strokeLinecap="round" opacity={0.75 - i * 0.2} />
      ))}
      <Char x={x} y={y} s={0.98} shirt="#16a34a" expr="pedas" armR={70} armL={-70} flip />
      <Fire x={x} y={y - 196} s={0.8} t={t} />
      <Sfx x={360} y={330} text="WUUUSH!" t={t} from={17.6} color="#7dd3fc" />
    </Cam>);
  } else if (t < 25) { // harga naik
    const flipP = interpolate(t, [22.8, 23.4], [0, 1], clamp);
    scene = (<Cam t={t} from={20.2} zoom={1.15} panX={-26}>
      <Gang t={t} />
      <Char x={578} y={700 + bob(t, 5, 3.4)} s={1.05} shirt="#f59e0b" hair="#3a2a18" flip armR={56} />
      <Char x={400} y={820} s={0.9} shirt="#16a34a" expr="pedas" armR={60} armL={-60} />
      <Fire x={400} y={640} s={0.7} t={t} />
      <g transform={`translate(560 900) scale(${1 - Math.abs(flipP - 0.5) * 1.6} 1) translate(-560 -900)`}>
        <Sign x={440} y={856} w={240} h={92} bg="#fff7e6" fs={36}
              lines={flipP < 0.5 ? [{t: "ES KELAPA", c: "#0c4a6e"}, {t: "5.000", c: "#14532d"}]
                                 : [{t: "ES KELAPA", c: "#0c4a6e"}, {t: "8.000", c: "#b91c1c"}]} />
      </g>
      <Coconut x={300} y={930} s={1.1} />
      <Sfx x={560} y={800} text="NAIK!" t={t} from={23.4} color="#fbbf24" />
    </Cam>);
  } else if (t < 29.2) { // antrean
    const crowd = [
      [300, 830, "#ec4899", "#f9a8d4"], [410, 870, "#0ea5e9", null],
      [250, 950, "#f59e0b", null], [380, 990, "#8b5cf6", "#c4b5fd"],
      [510, 950, "#16a34a", null],
    ];
    scene = (<Cam t={t} from={25} zoom={1.12}>
      <Gang t={t} />
      <Char x={600} y={700 + Math.sin(t * 9) * 6} s={1.0} shirt="#f59e0b" hair="#3a2a18" expr="kaget" flip armR={66} armL={-66} />
      {crowd.map(([x, y, c, hj], i) => (
        <g key={i}>
          <Char x={x} y={y + Math.abs(bob(t + i, 12, 9))} s={0.78} shirt={c} hijab={hj} expr="pedas" armR={62} armL={-62} flip={i % 2 === 0} />
          <Fire x={x} y={y - 158} s={0.55} t={t + i} />
        </g>
      ))}
      <Sfx x={360} y={320} text="PEDAAAS!" t={t} from={26.2} color="#f97316" size={60} />
    </Cam>);
  } else if (t < 35) { // papan paket
    const boardY = interpolate(t, [30.4, 31.4], [-260, 0], ease);
    scene = (<Cam t={t} from={29.2} zoom={1.13}>
      <Gang t={t} />
      <Char x={230} y={760 + bob(t, 5, 3.6)} s={1.0} shirt="#7c3aed" hijab="#a855f7" armR={64} />
      <Char x={560} y={760} s={0.95} shirt="#f59e0b" hair="#3a2a18" expr="kaget" flip />
      <g transform={`translate(0 ${boardY})`}>
        <Sign x={150} y={400} w={420} h={150} bg="#fff7e6" fs={42}
              lines={[{t: "PAKET SAMBAL", c: "#b91c1c"}, {t: "+ PENAWAR 10.000", c: "#14532d"}]} />
      </g>
      <Bowl x={250} y={1010} s={0.95} /><Coconut x={480} y={990} s={1.05} />
      <Sfx x={360} y={330} text="BRAKK!" t={t} from={31.4} size={58} />
    </Cam>);
  } else if (t < 38.2) { // protes
    scene = (<Cam t={t} from={35} zoom={1.17} panX={-24}>
      <Gang t={t} />
      <Char x={230} y={770} s={0.95} shirt="#7c3aed" hijab="#a855f7" />
      <Char x={520} y={720 + Math.sin(t * 12) * 7} s={1.12} shirt="#f59e0b" hair="#3a2a18" expr="pedas" flip armR={74} armL={-74} />
      <Sfx x={500} y={350} text="PROTES!" t={t} from={35.8} color="#f97316" />
    </Cam>);
  } else if (t < 42.2) { // bagi hasil
    const shakeY = Math.sin(t * 8) * 8;
    scene = (<Cam t={t} from={38.2} zoom={1.15}>
      <Gang t={t} />
      <Char x={255} y={740 + bob(t, 4, 3)} s={1.05} shirt="#7c3aed" hijab="#a855f7" armR={68} />
      <Char x={485} y={740} s={1.05} shirt="#f59e0b" hair="#3a2a18" expr="smile" flip armR={68} />
      <g transform={`translate(370 ${880 + shakeY})`}>
        <circle cx="0" cy="0" r="30" fill="#fff7ee" stroke={OUT} strokeWidth="7" />
        <path d="M-24 -8 q24 18 48 0" fill="none" stroke={OUT} strokeWidth="6" strokeLinecap="round" />
      </g>
      {[0, 1, 2].map((i) => (
        <text key={i} x={270 + i * 90} y={438 + Math.sin(t * 4 + i * 2) * 12} textAnchor="middle"
              fontFamily={FONT} fontWeight="900" fontSize="52" fill="#ffd23f" stroke={OUT} strokeWidth="7" paintOrder="stroke">Rp</text>
      ))}
      <Sfx x={360} y={340} text="DEAL!" t={t} from={41.2} color="#57a773" size={62} />
    </Cam>);
  } else if (t < 47.2) { // paket wide
    scene = (<Cam t={t} from={42.2} zoom={1.08}>
      <Gang t={t} banner />
      <Char x={158} y={742 + bob(t, 5, 4)} s={0.85} shirt="#7c3aed" hijab="#a855f7" armR={52} />
      <Char x={578} y={742 + bob(t + 1, 5, 4)} s={0.85} shirt="#f59e0b" hair="#3a2a18" flip armR={52} />
      <Char x={362} y={880 + Math.abs(bob(t, 10, 8))} s={0.92} shirt="#16a34a" expr="smile" armR={40} />
      <Coconut x={470} y={1010} s={1.0} /><Bowl x={260} y={1024} s={0.9} />
    </Cam>);
  } else if (t < 50) { // besok kembali
    const x = interpolate(t, [47.2, 49.6], [80, 430], ease);
    scene = (<Cam t={t} from={47.2} zoom={1.12}>
      <WarungSambal t={t} />
      <Char x={238} y={618 + bob(t, 4, 3)} s={1.05} shirt="#7c3aed" hijab="#a855f7" expr="kaget" armR={46} />
      <Char x={x} y={650 + Math.abs(bob(t, 13, 10))} s={1.0} shirt="#16a34a" expr="smile" armR={58} armL={-58} />
      <Counter y={948} /><Bowl x={300} y={952} s={1.25} /><Steam x={300} y={916} />
      <Sign x={430} y={430} w={240} h={110} bg="#450a0a" fs={36} lines={[{t: "LEVEL"}, {t: "PEDAS 10", c: "#fbbf24"}]} />
    </Cam>);
  } else if (t < 53) { // nggak kapok
    scene = (<Cam t={t} from={50} zoom={1.16} panX={-22}>
      <Gang t={t} banner />
      <Char x={520} y={730 + bob(t, 5, 3.6)} s={1.08} shirt="#f59e0b" hair="#3a2a18" expr="kaget" flip armR={54} />
      <Char x={300} y={820} s={0.95} shirt="#16a34a" expr="smile" armR={44} />
      <Coconut x={440} y={990} s={1.05} />
    </Cam>);
  } else { // punchline + end
    const endP = interpolate(t, [57.5, 58.3], [0, 1], ease);
    scene = (<>
      <Cam t={t} from={53} zoom={1.14}>
        <Gang t={t} banner />
        <Char x={300} y={800 + bob(t, 6, 4.4)} s={1.05} shirt="#16a34a" expr="smile" armR={72} armL={72} />
        <Coconut x={180} y={960} s={1.25} /><Coconut x={440} y={960} s={1.25} />
        <Char x={570} y={750} s={0.95} shirt="#f59e0b" hair="#3a2a18" expr="kaget" flip />
        <Char x={150} y={760 + bob(t, 5, 4)} s={0.9} shirt="#7c3aed" hijab="#a855f7" armR={56} />
        <Sfx x={360} y={330} text="DUA!" t={t} from={55.2} color="#7dd3fc" size={66} />
      </Cam>
      {endP > 0 && (
        <g opacity={endP}>
          <rect width="720" height="1280" fill="#14532d" opacity={0.88 * endP} />
          <text x="360" y="560" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="64"
                fill="#ffd23f" stroke={OUT} strokeWidth="10" paintOrder="stroke">SAMBAL BU LASTRI</text>
          <text x="360" y="640" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="42"
                fill="#fff" stroke={OUT} strokeWidth="8" paintOrder="stroke">PEDASNYA NAMPOL,</text>
          <text x="360" y="700" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="42"
                fill="#fff" stroke={OUT} strokeWidth="8" paintOrder="stroke">PENAWARNYA SIAP.</text>
        </g>
      )}
    </>);
  }

  const cap = CAPS.find(([a, b]) => t >= a && t < b);
  const capP = cap ? Math.min(1, (t - cap[0]) / 0.22) : 0;
  const capScale = interpolate(capP, [0, 0.7, 1], [0.82, 1.02, 1], ease);

  return (
    <AbsoluteFill style={{background: "#87ceeb"}}>
      <svg viewBox="0 0 720 1280" width="720" height="1280">{scene}</svg>
      {cap && (
        <svg viewBox="0 0 720 1280" width="720" height="1280" style={{position: "absolute", inset: 0}}>
          <g transform={`translate(360 1160) scale(${capScale}) translate(-360 -1160)`}>
            <Caption fs={41} lines={[{t: cap[2], c: "#ffd23f"}, ...(cap[3] ? [{t: cap[3]}] : [])]} y={cap[3] ? 1136 : 1166} />
          </g>
        </svg>
      )}
      <Audio src={staticFile("audio.mp3")} />
    </AbsoluteFill>
  );
};
