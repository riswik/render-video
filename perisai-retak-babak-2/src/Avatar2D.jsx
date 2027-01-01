import React from "react";
import {AbsoluteFill} from "remotion";

// Avatar 2D murni SVG (tanpa Three.js, tanpa generator AI).
// Desain ini adalah still asli dari kode yang sama yang nanti dianimasikan,
// jadi avatar pilihan Sij tampil sama persis di video final.

const Cloud = ({x, y, s = 1, fill = "#ffffff", opacity = 0.9}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} fill={fill}>
    <ellipse cx="0" cy="0" rx="70" ry="26" />
    <ellipse cx="-42" cy="8" rx="46" ry="20" />
    <ellipse cx="44" cy="8" rx="50" ry="21" />
    <ellipse cx="2" cy="-16" rx="44" ry="24" />
  </g>
);

const Crystal = ({x, y, s = 1, c1 = "#2dd4bf", c2 = "#0f766e"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points="0,-120 34,-30 22,70 -22,70 -34,-30" fill={c1} />
    <polygon points="0,-120 34,-30 22,70 0,70" fill={c2} opacity="0.55" />
    <polygon points="-58,-60 -34,-10 -28,70 -62,70" fill={c1} opacity="0.75" />
    <polygon points="58,-52 34,-8 30,70 62,70" fill={c1} opacity="0.65" />
    <polyline points="0,-120 0,70" stroke="#ecfeff" strokeWidth="4" opacity="0.7" />
  </g>
);

const Castle = ({x, y, s = 1, wall = "#e7e5f5", roof = "#6d28d9", win = "#fbbf24"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-95" y="-150" width="190" height="230" rx="10" fill={wall} />
    <rect x="-150" y="-95" width="62" height="175" rx="8" fill={wall} />
    <rect x="88" y="-95" width="62" height="175" rx="8" fill={wall} />
    <polygon points="-108,-150 0,-285 108,-150" fill={roof} />
    <polygon points="-162,-95 -119,-205 -76,-95" fill={roof} />
    <polygon points="76,-95 119,-205 162,-95" fill={roof} />
    <rect x="-7" y="-330" width="14" height="52" fill={roof} />
    <polygon points="7,-330 58,-316 7,-300" fill="#22c55e" />
    <circle cx="0" cy="-105" r="30" fill="#fff7ed" stroke={roof} strokeWidth="7" />
    <line x1="0" y1="-105" x2="0" y2="-126" stroke="#312e81" strokeWidth="6" strokeLinecap="round" />
    <line x1="0" y1="-105" x2="17" y2="-97" stroke="#312e81" strokeWidth="6" strokeLinecap="round" />
    {[-58, 0, 58].map((wx) => (
      <rect key={wx} x={wx - 15} y="-42" width="30" height="48" rx="15" fill={win} />
    ))}
    <rect x="-27" y="8" width="54" height="72" rx="24" fill="#4c1d95" />
  </g>
);

const Dragon = ({x, y, s = 1, body = "#38bdf8"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 18 Q-78 42 -118 8 Q-72 -2 -52 -28 Q-34 4 -6 2 Z" fill="#0369a1" opacity="0.85" />
    <path d="M28 4 Q88 -34 126 -18 Q92 14 48 26 Z" fill="#0284c7" opacity="0.9" />
    <ellipse cx="0" cy="22" rx="52" ry="34" fill={body} />
    <ellipse cx="8" cy="34" rx="30" ry="20" fill="#fef3c7" />
    <circle cx="48" cy="-8" r="31" fill={body} />
    <ellipse cx="72" cy="2" rx="20" ry="14" fill={body} />
    <polygon points="30,-34 42,-58 52,-32" fill="#fef3c7" />
    <polygon points="52,-36 68,-56 70,-30" fill="#fef3c7" />
    <circle cx="55" cy="-14" r="6" fill="#0f172a" />
    <circle cx="57" cy="-16" r="2" fill="#fff" />
    <circle cx="80" cy="-2" r="3" fill="#0f172a" />
    <path d="M62 12 Q74 18 86 10" stroke="#0f172a" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M-48 34 Q-104 58 -132 34" stroke={body} strokeWidth="17" fill="none" strokeLinecap="round" />
    <polygon points="-132,34 -158,18 -150,52" fill="#0369a1" />
  </g>
);

const Island = ({ground = "#4ade80", rock = "#78716c"}) => (
  <g>
    <polygon points="70,1035 650,1035 545,1190 360,1265 175,1190" fill={rock} />
    <polygon points="70,1035 650,1035 590,1105 130,1105" fill={rock} opacity="0.55" />
    <ellipse cx="360" cy="1035" rx="295" ry="52" fill={ground} />
    <ellipse cx="360" cy="1022" rx="255" ry="40" fill={ground} opacity="0.75" />
  </g>
);

const Shield = ({x, y, s = 1, flat = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="0" r="118" fill={flat ? "#b45309" : "#92400e"} />
    <circle cx="0" cy="0" r="104" fill={flat ? "#d97706" : "#b45309"} />
    {!flat && (
      <>
        <path d="M-70 -78 Q-20 0 -70 78" stroke="#78350f" strokeWidth="7" fill="none" opacity="0.6" />
        <path d="M0 -104 L0 104" stroke="#78350f" strokeWidth="7" opacity="0.6" />
        <path d="M70 -78 Q20 0 70 78" stroke="#78350f" strokeWidth="7" fill="none" opacity="0.6" />
      </>
    )}
    <circle cx="0" cy="0" r="118" fill="none" stroke={flat ? "#451a03" : "#57534e"} strokeWidth="14" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <circle key={a} cx={104 * Math.cos((a * Math.PI) / 180)} cy={104 * Math.sin((a * Math.PI) / 180)} r="9" fill="#d6d3d1" />
    ))}
    {/* retakan menyala hijau */}
    <polyline points="-18,-96 8,-48 -14,-6 22,38 2,92" fill="none" stroke="#22ff88" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
    <polyline points="8,-48 52,-30 78,-44" fill="none" stroke="#22ff88" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
    <polyline points="-14,-6 -56,16 -82,8" fill="none" stroke="#22ff88" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
    <polyline points="22,38 58,58" fill="none" stroke="#22ff88" strokeWidth="7" strokeLinecap="round" />
    <circle cx="0" cy="0" r="25" fill="#14532d" stroke="#22ff88" strokeWidth="6" />
    <path d="M0 -15 Q14 0 0 16 Q-14 0 0 -15" fill="#4ade80" />
  </g>
);

const SpikeHair = ({cx, cy, w, color = "#111827", flat = false}) => (
  <path
    d={`M ${cx - w} ${cy + 30}
        L ${cx - w - 18} ${cy - 58} L ${cx - w * 0.62} ${cy - 38}
        L ${cx - w * 0.72} ${cy - 118} L ${cx - w * 0.3} ${cy - 66}
        L ${cx - 12} ${cy - 142} L ${cx + w * 0.22} ${cy - 70}
        L ${cx + w * 0.58} ${cy - 128} L ${cx + w * 0.62} ${cy - 52}
        L ${cx + w + 16} ${cy - 84} L ${cx + w} ${cy + 34}
        Q ${cx + w * 0.55} ${cy - 6} ${cx + w * 0.3} ${cy + 30}
        Q ${cx} ${cy - 14} ${cx - w * 0.34} ${cy + 30}
        Q ${cx - w * 0.66} ${cy - 4} ${cx - w} ${cy + 30} Z`}
    fill={color}
    stroke={flat ? "none" : "#00000022"}
    strokeWidth="3"
    strokeLinejoin="round"
  />
);

const AnimeAvatar = () => (
  <g>
    {/* kaki */}
    <path d="M318 790 L306 985 L356 985 L360 830 L372 985 L424 985 L408 790 Z" fill="#1e293b" />
    <ellipse cx="322" cy="1002" rx="40" ry="18" fill="#f8fafc" />
    <ellipse cx="406" cy="1002" rx="40" ry="18" fill="#f8fafc" />
    <path d="M284 1000 Q322 986 360 1000 L360 1012 L284 1012 Z" fill="#14b8a6" />
    <path d="M368 1000 Q406 986 444 1000 L444 1012 L368 1012 Z" fill="#14b8a6" />
    {/* lengan kiri melambai santai */}
    <path d="M292 585 Q218 640 205 735" stroke="#0f766e" strokeWidth="52" fill="none" strokeLinecap="round" />
    <circle cx="203" cy="752" r="27" fill="#ffd9b3" />
    {/* badan hoodie */}
    <path d="M282 548 Q360 512 438 548 L456 800 Q360 832 264 800 Z" fill="#14b8a6" />
    <path d="M282 548 Q360 512 438 548 L444 640 Q360 606 276 640 Z" fill="#0d9488" />
    <line x1="360" y1="560" x2="360" y2="806" stroke="#0f766e" strokeWidth="8" />
    <path d="M306 720 L414 720 L398 790 L322 790 Z" fill="#0f766e" opacity="0.75" />
    <path d="M330 548 Q360 580 390 548 L382 600 Q360 618 338 600 Z" fill="#f0fdfa" />
    {/* lengan kanan memegang perisai */}
    <path d="M432 590 Q500 630 512 705" stroke="#0f766e" strokeWidth="52" fill="none" strokeLinecap="round" />
    {/* leher + kepala */}
    <rect x="338" y="492" width="44" height="58" rx="16" fill="#f2c294" />
    <ellipse cx="360" cy="408" rx="112" ry="118" fill="#ffd9b3" />
    <ellipse cx="250" cy="420" rx="20" ry="30" fill="#ffd9b3" />
    <ellipse cx="470" cy="420" rx="20" ry="30" fill="#ffd9b3" />
    <SpikeHair cx={360} cy={352} w={118} />
    {/* wajah anime */}
    <path d="M292 414 Q314 402 336 414" stroke="#111827" strokeWidth="8" fill="none" strokeLinecap="round" />
    <path d="M386 414 Q408 402 430 414" stroke="#111827" strokeWidth="8" fill="none" strokeLinecap="round" />
    <ellipse cx="314" cy="442" rx="17" ry="25" fill="#ffffff" />
    <ellipse cx="408" cy="442" rx="17" ry="25" fill="#ffffff" />
    <ellipse cx="314" cy="446" rx="11" ry="19" fill="#0f766e" />
    <ellipse cx="408" cy="446" rx="11" ry="19" fill="#0f766e" />
    <circle cx="314" cy="448" r="6" fill="#0f172a" />
    <circle cx="408" cy="448" r="6" fill="#0f172a" />
    <circle cx="310" cy="438" r="4" fill="#fff" />
    <circle cx="404" cy="438" r="4" fill="#fff" />
    <path d="M360 458 Q352 478 362 484" stroke="#d97706" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
    <path d="M326 502 Q360 528 396 500" stroke="#9a3412" strokeWidth="8" fill="none" strokeLinecap="round" />
    <ellipse cx="286" cy="486" rx="24" ry="12" fill="#fda4af" opacity="0.65" />
    <ellipse cx="436" cy="486" rx="24" ry="12" fill="#fda4af" opacity="0.65" />
    <Shield x={528} y={735} s={0.92} />
    <circle cx="514" cy="718" r="26" fill="#ffd9b3" />
  </g>
);

const ChibiAvatar = () => (
  <g>
    <path d="M322 828 L314 962 L356 962 L360 868 L366 962 L410 962 L400 828 Z" fill="#334155" />
    <ellipse cx="326" cy="980" rx="38" ry="18" fill="#ffffff" />
    <ellipse cx="400" cy="980" rx="38" ry="18" fill="#ffffff" />
    <path d="M290 978 Q326 964 362 978 L362 992 L290 992 Z" fill="#2dd4bf" />
    <path d="M364 978 Q400 964 436 978 L436 992 L364 992 Z" fill="#2dd4bf" />
    {/* tangan melambai */}
    <path d="M292 690 Q205 625 188 525" stroke="#5eead4" strokeWidth="54" fill="none" strokeLinecap="round" />
    <circle cx="186" cy="502" r="34" fill="#ffe0bd" />
    <path d="M164 478 L150 438 M188 472 L188 428 M212 480 L228 442" stroke="#ffe0bd" strokeWidth="17" strokeLinecap="round" />
    {/* badan mungil */}
    <path d="M278 652 Q360 618 442 652 L452 842 Q360 872 268 842 Z" fill="#5eead4" />
    <path d="M278 652 Q360 618 442 652 L446 716 Q360 682 274 716 Z" fill="#2dd4bf" />
    <circle cx="360" cy="762" r="34" fill="#f0fdfa" />
    <path d="M360 738 Q380 762 360 788 Q340 762 360 738" fill="#22c55e" />
    <path d="M436 692 Q498 724 506 788" stroke="#2dd4bf" strokeWidth="52" fill="none" strokeLinecap="round" />
    {/* kepala besar */}
    <rect x="336" y="590" width="48" height="52" rx="18" fill="#f2c294" />
    <circle cx="360" cy="452" r="168" fill="#ffe0bd" />
    <ellipse cx="196" cy="470" rx="26" ry="38" fill="#ffe0bd" />
    <ellipse cx="524" cy="470" rx="26" ry="38" fill="#ffe0bd" />
    <SpikeHair cx={360} cy={356} w={168} />
    <ellipse cx="292" cy="478" rx="30" ry="44" fill="#ffffff" />
    <ellipse cx="428" cy="478" rx="30" ry="44" fill="#ffffff" />
    <ellipse cx="292" cy="486" rx="20" ry="34" fill="#0f766e" />
    <ellipse cx="428" cy="486" rx="20" ry="34" fill="#0f766e" />
    <circle cx="292" cy="490" r="11" fill="#0f172a" />
    <circle cx="428" cy="490" r="11" fill="#0f172a" />
    <circle cx="284" cy="472" r="8" fill="#fff" />
    <circle cx="420" cy="472" r="8" fill="#fff" />
    <path d="M258 424 Q292 408 326 424" stroke="#111827" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M394 424 Q428 408 462 424" stroke="#111827" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M318 552 Q360 596 404 550 Q398 604 360 606 Q322 604 318 552" fill="#7c2d12" />
    <ellipse cx="360" cy="590" rx="24" ry="13" fill="#fb7185" />
    <ellipse cx="252" cy="540" rx="36" ry="18" fill="#fda4af" opacity="0.8" />
    <ellipse cx="468" cy="540" rx="36" ry="18" fill="#fda4af" opacity="0.8" />
    <Shield x={530} y={800} s={0.78} />
    <circle cx="508" cy="792" r="28" fill="#ffe0bd" />
  </g>
);

const FlatAvatar = () => (
  <g>
    <rect x="312" y="792" width="42" height="190" fill="#1e1b4b" />
    <rect x="372" y="792" width="42" height="190" fill="#1e1b4b" />
    <polygon points="300,982 358,982 358,1014 286,1014" fill="#facc15" />
    <polygon points="368,982 426,982 442,1014 368,1014" fill="#facc15" />
    <polygon points="292,574 214,724 258,748 318,650" fill="#0d9488" />
    <circle cx="230" cy="742" r="27" fill="#ffcf9f" />
    <polygon points="428,574 508,690 468,720 404,648" fill="#0d9488" />
    <polygon points="284,540 436,540 458,812 262,812" fill="#14b8a6" />
    <polygon points="284,540 436,540 442,622 278,622" fill="#facc15" />
    <rect x="338" y="488" width="44" height="62" fill="#f2b880" />
    <circle cx="360" cy="402" r="118" fill="#ffcf9f" />
    <SpikeHair cx={360} cy={348} w={120} color="#1e1b4b" flat />
    <circle cx="316" cy="438" r="13" fill="#1e1b4b" />
    <circle cx="406" cy="438" r="13" fill="#1e1b4b" />
    <path d="M324 500 Q360 528 398 498" stroke="#1e1b4b" strokeWidth="11" fill="none" strokeLinecap="round" />
    <circle cx="282" cy="482" r="18" fill="#fb7185" />
    <circle cx="440" cy="482" r="18" fill="#fb7185" />
    <polygon points="360,650 392,700 360,752 328,700" fill="#22ff88" />
    <Shield x={532} y={742} s={0.94} flat />
    <circle cx="492" cy="708" r="27" fill="#ffcf9f" />
  </g>
);

const Label = ({title, sub, dark = false}) => (
  <g fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle">
    <rect x="110" y="54" width="500" height="118" rx="34" fill={dark ? "#1e1b4b" : "#ffffff"} opacity="0.92" />
    <text x="360" y="112" fontSize="47" fontWeight="900" fill={dark ? "#facc15" : "#134e4a"}>{title}</text>
    <text x="360" y="150" fontSize="27" fontWeight="700" fill={dark ? "#ffffff" : "#0f766e"}>{sub}</text>
  </g>
);

export const Avatar2DStill = ({variant = 1}) => {
  const skies = {
    1: ["#312e81", "#7c3aed", "#f9a8d4"],
    2: ["#38bdf8", "#7dd3fc", "#fef9c3"],
    3: ["#1e1b4b", "#6d28d9", "#db2777"],
  }[variant];
  return (
    <AbsoluteFill>
      <svg width="720" height="1280" viewBox="0 0 720 1280">
        <defs>
          <linearGradient id={`sky${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skies[0]} />
            <stop offset="55%" stopColor={skies[1]} />
            <stop offset="100%" stopColor={skies[2]} />
          </linearGradient>
        </defs>
        <rect width="720" height="1280" fill={`url(#sky${variant})`} />
        <circle cx={variant === 2 ? 592 : 108} cy="238" r="58" fill={variant === 2 ? "#fef08a" : "#fef3c7"} opacity="0.95" />
        <Cloud x={128} y={300} s={0.85} opacity={0.75} />
        <Cloud x={600} y={392} s={0.72} opacity={0.7} />
        <Cloud x={118} y={880} s={0.95} opacity={0.55} />
        <Cloud x={618} y={930} s={0.9} opacity={0.5} />
        <Castle x={112} y={725} s={0.56} wall={variant === 3 ? "#ede9fe" : "#e7e5f5"} roof={variant === 3 ? "#db2777" : "#6d28d9"} />
        <Crystal x={628} y={852} s={0.82} c1={variant === 3 ? "#e879f9" : "#2dd4bf"} c2={variant === 3 ? "#a21caf" : "#0f766e"} />
        <Crystal x={76} y={928} s={0.55} />
        <Dragon x={548} y={258} s={0.72} />
        <Island ground={variant === 3 ? "#22c55e" : "#4ade80"} rock={variant === 3 ? "#44403c" : "#78716c"} />
        {variant === 1 && <AnimeAvatar />}
        {variant === 2 && <ChibiAvatar />}
        {variant === 3 && <FlatAvatar />}
        {variant === 1 && <Label title="RAKA 2D ANIME" sub="Perisai Retak • desain dari kode" />}
        {variant === 2 && <Label title="RAKA 2D CHIBI" sub="Kepala besar • lucu • ekspresif" />}
        {variant === 3 && <Label title="RAKA FLAT VECTOR" sub="Minimalis • warna berani" dark />}
      </svg>
    </AbsoluteFill>
  );
};
