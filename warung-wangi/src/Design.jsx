import React from "react";
import {AbsoluteFill} from "remotion";

// Desain still orisinal "Sambal Bu Lastri" — gaya terinspirasi referensi:
// karakter flat wajah bulat putih outline tebal di latar warung 2.5D detail,
// caption besar kuning-putih per frasa. Cerita & karakter beda dari referensi.
const OUT = "#1d1a16";
const FONT = "'Noto Sans','DejaVu Sans',sans-serif";

export const Caption = ({lines, y = 1120, fs = 46}) => (
  <g fontFamily={FONT} fontWeight="900" textAnchor="middle"
     style={{paintOrder: "stroke"}} stroke={OUT} strokeWidth="10" strokeLinejoin="round">
    {lines.map((l, i) => (
      <text key={i} x="360" y={y + i * 58} fontSize={fs} fill={l.c || "#fff"}>{l.t}</text>
    ))}
  </g>
);

export const Steam = ({x, y, s = 1, o = 0.75}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="#ffffff"
     strokeWidth="9" strokeLinecap="round" opacity={o}>
    <path d="M0 0 C -18 -34, 18 -52, 0 -92" />
    <path d="M38 6 C 20 -28, 56 -48, 38 -86" opacity="0.7" />
    <path d="M-38 8 C -54 -24, -20 -44, -36 -78" opacity="0.55" />
  </g>
);

// Karakter flat: wajah oval putih, outline tebal, badan warna, lengan garis.
export const Char = ({x, y, s = 1, shirt = "#e4572e", hijab = null, hair = "#2b2118",
               expr = "smile", armL = -30, armR = 30, skin = "#fff7ee", flip = false}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {/* kaki */}
    <path d="M-26 196 L-30 268 M26 196 L34 268" stroke={OUT} strokeWidth="15" strokeLinecap="round" />
    <ellipse cx="-38" cy="274" rx="26" ry="11" fill="#31456b" stroke={OUT} strokeWidth="6" />
    <ellipse cx="44" cy="274" rx="26" ry="11" fill="#31456b" stroke={OUT} strokeWidth="6" />
    {/* lengan belakang */}
    <path d={`M-58 96 Q ${-96 + armL} ${150} ${-104 + armL * 1.6} ${196 - Math.abs(armL)}`}
          fill="none" stroke={OUT} strokeWidth="17" strokeLinecap="round" />
    <circle cx={-104 + armL * 1.6} cy={196 - Math.abs(armL)} r="15" fill={skin} stroke={OUT} strokeWidth="6" />
    {/* badan */}
    <path d="M-64 208 L-58 84 Q0 58 58 84 L64 208 Q0 226 -64 208 Z"
          fill={shirt} stroke={OUT} strokeWidth="8" strokeLinejoin="round" />
    <path d="M-58 120 Q0 140 58 120 L60 160 Q0 180 -60 160 Z" fill="#000" opacity="0.12" />
    {/* lengan depan */}
    <path d={`M58 96 Q ${96 + armR} 140 ${104 + armR * 1.6} ${186 - Math.abs(armR)}`}
          fill="none" stroke={OUT} strokeWidth="17" strokeLinecap="round" />
    <circle cx={104 + armR * 1.6} cy={186 - Math.abs(armR)} r="15" fill={skin} stroke={OUT} strokeWidth="6" />
    {/* kepala */}
    {hijab ? (
      <>
        <path d="M-86 66 Q-96 -78 0 -92 Q96 -78 86 66 Q60 96 0 96 Q-60 96 -86 66 Z"
              fill={hijab} stroke={OUT} strokeWidth="8" strokeLinejoin="round" />
        <ellipse cx="0" cy="-6" rx="62" ry="70" fill={skin} stroke={OUT} strokeWidth="7" />
        <path d="M-62 -30 Q0 -86 62 -30 Q30 -58 0 -56 Q-30 -58 -62 -30 Z" fill={hijab} opacity="0.9" />
      </>
    ) : (
      <>
        <ellipse cx="0" cy="-8" rx="68" ry="76" fill={skin} stroke={OUT} strokeWidth="8" />
        <path d="M-68 -34 Q-62 -92 6 -90 Q66 -88 68 -30 Q40 -62 2 -58 Q-42 -62 -68 -34 Z"
              fill={hair} stroke={OUT} strokeWidth="6" strokeLinejoin="round" />
      </>
    )}
    {/* wajah */}
    {expr === "pedas" ? (
      <>
        <path d="M-40 -16 l22 10 M-40 -6 l22 -10 M18 -16 l22 10 M18 -6 l22 -10"
              stroke={OUT} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="0" cy="34" rx="17" ry="21" fill="#8c2f1b" stroke={OUT} strokeWidth="6" />
        <path d="M-12 44 q12 22 24 0 q-4 26 -12 26 q-8 0 -12 -26" fill="#ef7d9b" stroke={OUT} strokeWidth="5" />
        <path d="M-78 -34 q-14 22 0 34 q14 -12 0 -34 M78 -34 q14 22 0 34 q-14 -12 0 -34" fill="#7fd4f2" stroke={OUT} strokeWidth="5" />
      </>
    ) : expr === "kaget" ? (
      <>
        <circle cx="-27" cy="-10" r="10" fill="#fff" stroke={OUT} strokeWidth="6" />
        <circle cx="27" cy="-10" r="10" fill="#fff" stroke={OUT} strokeWidth="6" />
        <circle cx="-27" cy="-8" r="4" fill={OUT} /><circle cx="27" cy="-8" r="4" fill={OUT} />
        <ellipse cx="0" cy="32" rx="13" ry="17" fill="#8c2f1b" stroke={OUT} strokeWidth="6" />
        <path d="M-44 -36 q16 -10 32 -2 M12 -38 q16 -8 32 2" fill="none" stroke={OUT} strokeWidth="7" strokeLinecap="round" />
      </>
    ) : (
      <>
        <path d="M-42 -12 q14 12 28 0 M14 -12 q14 12 28 0" fill="none" stroke={OUT} strokeWidth="7" strokeLinecap="round" />
        <path d="M-20 26 q20 18 40 0" fill="none" stroke={OUT} strokeWidth="7" strokeLinecap="round" />
        <path d="M-44 -34 q15 -8 30 -2 M14 -36 q15 -6 30 2" fill="none" stroke={OUT} strokeWidth="6" strokeLinecap="round" />
      </>
    )}
    <ellipse cx="-46" cy="18" rx="13" ry="8" fill="#f6a08c" opacity="0.75" />
    <ellipse cx="46" cy="18" rx="13" ry="8" fill="#f6a08c" opacity="0.75" />
    <path d="M0 2 q6 10 -2 16" fill="none" stroke={OUT} strokeWidth="5" strokeLinecap="round" />
  </g>
);

export const Awning = ({x, y, w, c1, c2}) => {
  const n = 9, sw = w / n;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => (
        <path key={i} d={`M${x + i * sw} ${y} h${sw} l14 74 h-${sw} Z`}
              fill={i % 2 ? c2 : c1} stroke={OUT} strokeWidth="5" strokeLinejoin="round" />
      ))}
      {Array.from({length: n}).map((_, i) => (
        <circle key={"s" + i} cx={x + i * sw + sw / 2 + 12} cy={y + 76} r={sw / 2}
                fill={i % 2 ? c2 : c1} stroke={OUT} strokeWidth="5" />
      ))}
    </g>
  );
};

export const Sign = ({x, y, w, h, bg, lines, fs = 34}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="14" fill={bg} stroke={OUT} strokeWidth="7" />
    {lines.map((l, i) => (
      <text key={i} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * (fs + 6) + fs * 0.36}
            textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={fs} fill={l.c || "#fff"}>{l.t}</text>
    ))}
  </g>
);

export const Jars = ({x, y, n = 6}) => (
  <g>
    <rect x={x - 12} y={y + 44} width={n * 52 + 16} height="14" rx="6" fill="#7a4a21" stroke={OUT} strokeWidth="5" />
    {Array.from({length: n}).map((_, i) => (
      <g key={i}>
        <rect x={x + i * 52} y={y} width="40" height="46" rx="9"
              fill={["#d64533", "#f2a03d", "#57a773", "#e8c547", "#b5446e", "#4d96ff"][i % 6]}
              stroke={OUT} strokeWidth="5" />
        <rect x={x + i * 52 + 4} y={y - 10} width="32" height="13" rx="5" fill="#5b3a1a" stroke={OUT} strokeWidth="4" />
      </g>
    ))}
  </g>
);

export const Counter = ({y = 900, c = "#9c5a28"}) => (
  <g>
    <path d={`M-20 ${y} L740 ${y - 46} L740 1280 L-20 1280 Z`} fill={c} stroke={OUT} strokeWidth="7" />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M-20 ${y + 66 + i * 78} L740 ${y + 20 + i * 78}`} stroke="#00000033" strokeWidth="7" />
    ))}
    <path d={`M-20 ${y} L740 ${y - 46} L740 ${y - 6} L-20 ${y + 40} Z`} fill="#c07f3e" stroke={OUT} strokeWidth="7" />
  </g>
);

export const Bowl = ({x, y, s = 1, food = "#d64533"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-86 0 Q0 76 86 0 L72 -16 Q0 8 -72 -16 Z" fill="#2e6f8e" stroke={OUT} strokeWidth="7" strokeLinejoin="round" />
    <ellipse cx="0" cy="-14" rx="74" ry="17" fill={food} stroke={OUT} strokeWidth="6" />
    <circle cx="-30" cy="-18" r="8" fill="#ffd23f" /><circle cx="14" cy="-12" r="7" fill="#57a773" />
    <circle cx="40" cy="-19" r="6" fill="#fff" />
    <path d="M52 -26 q34 -30 58 -34" fill="none" stroke="#5b3a1a" strokeWidth="11" strokeLinecap="round" />
  </g>
);

export const Lamps = ({y = 150, n = 5, warm = "#ffd23f"}) => (
  <g>
    <path d={`M-10 ${y - 60} Q360 ${y + 26} 730 ${y - 60}`} fill="none" stroke={OUT} strokeWidth="6" />
    {Array.from({length: n}).map((_, i) => {
      const x = 70 + i * ((720 - 140) / (n - 1));
      const yy = y - 34 + Math.sin((i / (n - 1)) * Math.PI) * 34;
      return (
        <g key={i}>
          <circle cx={x} cy={yy + 26} r="34" fill={warm} opacity="0.28" />
          <path d={`M${x} ${yy} v14`} stroke={OUT} strokeWidth="6" />
          <circle cx={x} cy={yy + 28} r="15" fill={warm} stroke={OUT} strokeWidth="5" />
        </g>
      );
    })}
  </g>
);

export const Sky = ({top, mid, bot}) => (
  <>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} /><stop offset="0.55" stopColor={mid} /><stop offset="1" stopColor={bot} />
      </linearGradient>
    </defs>
    <rect width="720" height="1280" fill="url(#sky)" />
  </>
);

// ---------- Desain 1: close-up warung sambal pagi ----------
const D1 = () => (
  <svg viewBox="0 0 720 1280" width="720" height="1280">
    <Sky top="#8fd3f4" mid="#cdeffd" bot="#fdf3d8" />
    <circle cx="624" cy="104" r="52" fill="#ffd23f" stroke={OUT} strokeWidth="6" />
    <g fill="#ffffff" opacity="0.92">
      <ellipse cx="130" cy="110" rx="86" ry="30" /><ellipse cx="190" cy="92" rx="58" ry="26" />
      <ellipse cx="470" cy="70" rx="70" ry="24" />
    </g>
    {/* dinding warung */}
    <path d="M-10 300 L730 252 L730 940 L-10 990 Z" fill="#1f7a6d" stroke={OUT} strokeWidth="7" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${60 + i * 118} 292 L${60 + i * 118} 972`} stroke="#14554c" strokeWidth="9" />
    ))}
    <Awning x={-30} y={196} w={780} c1="#d64533" c2="#fff3e0" />
    <Sign x={176} y={318} w={368} h={96} bg="#14532d" fs={40}
          lines={[{t: "SAMBAL BU LASTRI"}, {t: "PEDASNYA NAMPOL!", c: "#ffd23f"}]} />
    <Jars x={56} y={478} n={6} />
    <Jars x={392} y={462} n={5} />
    <Lamps y={452} n={5} />
    <Char x={238} y={618} s={1.06} shirt="#7c3aed" hijab="#a855f7" expr="smile" armR={46} armL={-14} />
    <Char x={540} y={652} s={0.98} shirt="#16a34a" hair="#171310" expr="kaget" armR={-52} armL={20} flip />
    <Counter y={948} />
    <Bowl x={300} y={952} s={1.25} />
    <Steam x={300} y={916} s={1.15} />
    <Bowl x={556} y={928} s={0.82} food="#f4f1de" />
    <Sign x={36} y={1018} w={216} h={74} bg="#fff7e6" fs={30}
          lines={[{t: "SAMBAL", c: "#b91c1c"}, {t: "3.000", c: "#14532d"}]} />
    <Caption lines={[{t: "SAMBALNYA CUMA", c: "#ffd23f"}, {t: "SEUJUNG SENDOK."}]} y={1164} />
  </svg>
);

// ---------- Desain 2: wide gang dua warung berhadapan ----------
const D2 = () => (
  <svg viewBox="0 0 720 1280" width="720" height="1280">
    <Sky top="#5db9ec" mid="#aee3fb" bot="#fff2cf" />
    <circle cx="96" cy="92" r="44" fill="#ffd23f" stroke={OUT} strokeWidth="6" />
    <g fill="#fff" opacity="0.95">
      <ellipse cx="330" cy="86" rx="92" ry="28" /><ellipse cx="590" cy="130" rx="78" ry="25" />
    </g>
    {/* gedung jauh + pohon */}
    <g stroke={OUT} strokeWidth="6">
      <rect x="286" y="238" width="66" height="190" fill="#f4a261" />
      <rect x="360" y="196" width="58" height="232" fill="#e76f51" />
      <rect x="424" y="256" width="62" height="172" fill="#f2cc8f" />
    </g>
    <g fill="#2e7d32" stroke={OUT} strokeWidth="6">
      <circle cx="338" cy="300" r="52" /><circle cx="392" cy="268" r="44" />
    </g>
    {/* jalan perspektif */}
    <path d="M238 1280 L330 560 L404 560 L512 1280 Z" fill="#8d99ae" stroke={OUT} strokeWidth="7" />
    <path d="M368 1280 L366 600" stroke="#fff" strokeWidth="10" strokeDasharray="42 34" />
    {/* warung kiri sambal */}
    <path d="M-10 470 L322 540 L322 1280 L-10 1280 Z" fill="#1f7a6d" stroke={OUT} strokeWidth="7" />
    <Awning x={-36} y={392} w={372} c1="#d64533" c2="#fff3e0" />
    <Sign x={26} y={512} w={252} h={82} bg="#14532d" fs={31}
          lines={[{t: "SAMBAL"}, {t: "BU LASTRI", c: "#ffd23f"}]} />
    <Jars x={40} y={646} n={4} />
    <Char x={158} y={742} s={0.82} shirt="#7c3aed" hijab="#a855f7" armR={40} />
    {/* warung kanan es kelapa */}
    <path d="M730 470 L408 540 L408 1280 L730 1280 Z" fill="#b45309" stroke={OUT} strokeWidth="7" />
    <Awning x={388} y={392} w={372} c1="#2563eb" c2="#e0f2fe" />
    <Sign x={446} y={512} w={252} h={82} bg="#0c4a6e" fs={31}
          lines={[{t: "ES KELAPA"}, {t: "PAK BIMO", c: "#7dd3fc"}]} />
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={492 + i * 56} cy={676} r="25" fill="#57a773" stroke={OUT} strokeWidth="6" />
          <path d={`M${492 + i * 56} 652 q4 -18 18 -22`} fill="none" stroke="#2e7d32" strokeWidth="8" strokeLinecap="round" />
        </g>
      ))}
    </g>
    <Char x={578} y={742} s={0.82} shirt="#f59e0b" hair="#3a2a18" expr="smile" flip armR={-38} />
    {/* pelanggan kepedesan lari di tengah */}
    <Char x={362} y={872} s={0.94} shirt="#16a34a" expr="pedas" armR={64} armL={-64} />
    
    <Char x={196} y={968} s={0.72} shirt="#ec4899" hijab="#f9a8d4" expr="kaget" />
    <Char x={536} y={972} s={0.72} shirt="#0ea5e9" expr="smile" flip />
    <Caption lines={[{t: "YANG KEPEDESAN LARI", c: "#ffd23f"}, {t: "KE SEBERANG."}]} y={1164} />
  </svg>
);

// ---------- Desain 3: malam warung tenda, reaksi pedas ----------
const D3 = () => (
  <svg viewBox="0 0 720 1280" width="720" height="1280">
    <Sky top="#172554" mid="#3b2f63" bot="#7c3f58" />
    <circle cx="612" cy="96" r="40" fill="#fef9c3" stroke={OUT} strokeWidth="6" />
    <circle cx="596" cy="84" r="34" fill="#3b2f63" opacity="0.55" />
    <g fill="#fff">
      {[[70, 80], [150, 150], [250, 64], [360, 118], [470, 58], [540, 168], [110, 230], [660, 220]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 6} opacity="0.9" />
      ))}
    </g>
    <path d="M-10 330 L730 286 L730 960 L-10 1010 Z" fill="#134e4a" stroke={OUT} strokeWidth="7" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${60 + i * 118} 322 L${60 + i * 118} 992`} stroke="#0b3532" strokeWidth="9" />
    ))}
    <Awning x={-30} y={224} w={780} c1="#7c2d12" c2="#fde68a" />
    <Lamps y={392} n={6} warm="#fbbf24" />
    <Sign x={56} y={452} w={392} h={92} bg="#450a0a" fs={34}
          lines={[{t: "LEVEL PEDAS 1-10"}, {t: "BERANI COBA?", c: "#fbbf24"}]} />
    <Jars x={70} y={590} n={5} />
    <Char x={216} y={700} s={1.0} shirt="#7c3aed" hijab="#a855f7" expr="smile" armR={52} />
    <Char x={516} y={686} s={1.12} shirt="#16a34a" expr="pedas" armR={70} armL={-70} />
    {/* api pedas di atas kepala pelanggan */}
    <g transform="translate(516 512)">
      <path d="M0 -64 Q42 -8 26 34 Q12 66 -14 52 Q-44 34 -30 -8 Q-18 -38 0 -64 Z"
            fill="#f97316" stroke={OUT} strokeWidth="6" strokeLinejoin="round" />
      <path d="M0 -26 Q20 4 10 30 Q0 48 -12 32 Q-22 8 0 -26 Z" fill="#fbbf24" />
    </g>
    <Counter y={972} c="#6b3f1d" />
    <Bowl x={250} y={976} s={1.1} />
    <Steam x={250} y={942} />
    <g transform="translate(560 958)">
      <path d="M-44 -70 h88 l-12 128 h-64 Z" fill="#bae6fd" stroke={OUT} strokeWidth="7" strokeLinejoin="round" opacity="0.92" />
      <path d="M-40 -34 h80 l-6 92 h-68 Z" fill="#38bdf8" opacity="0.75" />
      <path d="M18 -70 L48 -128" stroke="#e11d48" strokeWidth="13" strokeLinecap="round" />
      <circle cx="-14" cy="8" r="13" fill="#fff" opacity="0.8" /><circle cx="18" cy="30" r="10" fill="#fff" opacity="0.8" />
    </g>
    <Caption lines={[{t: "ES KELAPANYA", c: "#ffd23f"}, {t: "LANGSUNG NAIK HARGA."}]} y={1164} />
  </svg>
);

export const DesignStill = ({variant = 1}) => (
  <AbsoluteFill style={{background: "#000"}}>
    {variant === 1 ? <D1 /> : variant === 2 ? <D2 /> : <D3 />}
  </AbsoluteFill>
);
