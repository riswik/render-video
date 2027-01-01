import React from "react";
import {AbsoluteFill} from "remotion";

const Label = ({title, sub, dark}) => (
  <div style={{position:"absolute",left:0,right:0,bottom:44,textAlign:"center",fontFamily:"Arial Black, Arial, sans-serif",color:dark?"#fff":"#3b2a20",textShadow:dark?"0 4px 0 #000":"none"}}>
    <div style={{fontSize:44,letterSpacing:1,whiteSpace:"nowrap"}}>{title}</div>
    <div style={{fontSize:25,fontFamily:"Arial, sans-serif",fontWeight:700,opacity:.9}}>{sub}</div>
  </div>
);

/* 1 — SHONEN ANIME TAJAM: garis tegas, sudut runcing, cel-shading keras, pose diagonal */
const Shonen = () => (
  <AbsoluteFill style={{background:"linear-gradient(160deg,#0b1026 0%,#17265c 55%,#3b1163 100%)"}}>
    <svg width="720" height="1280" viewBox="0 0 720 1280">
      {/* speed lines */}
      {Array.from({length:26}).map((_,i)=>(
        <line key={i} x1={-80+i*34} y1="1280" x2={180+i*34} y2="0" stroke={i%3?"#ffffff":"#37f5c8"} strokeWidth={i%4?2:5} opacity={i%3?.14:.4}/>
      ))}
      <polygon points="0,1030 720,860 720,1280 0,1280" fill="#070b1d"/>
      <polygon points="0,1030 720,860 720,920 0,1090" fill="#37f5c8" opacity=".85"/>
      {/* kaki diagonal aksi */}
      <polygon points="330,760 250,1010 185,1000 275,730" fill="#10182e" stroke="#000" strokeWidth="7"/>
      <polygon points="405,760 520,955 575,925 455,725" fill="#1b2a4d" stroke="#000" strokeWidth="7"/>
      <polygon points="160,995 265,1015 245,1055 130,1040" fill="#e8f6ff" stroke="#000" strokeWidth="7"/>
      <polygon points="520,950 610,905 635,945 545,995" fill="#e8f6ff" stroke="#000" strokeWidth="7"/>
      {/* badan jaket sudut */}
      <polygon points="285,470 455,440 500,760 300,790 245,590" fill="#00a99a" stroke="#000" strokeWidth="8"/>
      <polygon points="370,455 455,440 500,760 395,775" fill="#007c78"/>
      <polygon points="330,470 405,460 390,650 335,660" fill="#f4fbff" stroke="#000" strokeWidth="6"/>
      <polygon points="245,590 300,790 350,785 315,560" fill="#ffd23f" stroke="#000" strokeWidth="6"/>
      {/* lengan kiri mengepal ke depan */}
      <polygon points="290,500 150,610 185,670 320,585" fill="#00a99a" stroke="#000" strokeWidth="8"/>
      <polygon points="105,600 180,585 205,650 150,700 95,665" fill="#ffc79a" stroke="#000" strokeWidth="8"/>
      <path d="M120 625 L175 620 M125 650 L180 645" stroke="#000" strokeWidth="6"/>
      {/* perisai besar runcing kanan */}
      <polygon points="505,390 660,450 640,760 520,880 450,720 455,470" fill="#8a5a2b" stroke="#000" strokeWidth="9"/>
      <polygon points="505,390 660,450 640,760 560,820 545,430" fill="#b57a3a"/>
      <path d="M545 455 L575 560 L540 625 L600 700 L565 800" fill="none" stroke="#39ff88" strokeWidth="13" strokeLinejoin="round"/>
      <path d="M575 560 L630 535 M540 625 L490 660" stroke="#39ff88" strokeWidth="9"/>
      <circle cx="555" cy="620" r="34" fill="#39ff88" stroke="#000" strokeWidth="7"/>
      {/* kepala rahang tajam */}
      <polygon points="285,250 450,235 465,390 390,480 305,430 270,330" fill="#ffc79a" stroke="#000" strokeWidth="8"/>
      <polygon points="390,240 465,390 390,480 375,300" fill="#f0a878"/>
      {/* rambut spike runcing */}
      <polygon points="255,300 215,150 300,225 285,80 365,190 405,55 445,185 530,95 480,225 545,190 470,300 430,215 385,275 340,205 300,285" fill="#111827" stroke="#000" strokeWidth="8" strokeLinejoin="round"/>
      <polygon points="405,55 445,185 480,225 430,215 405,150" fill="#37f5c8"/>
      {/* mata tajam */}
      <polygon points="300,340 360,325 355,350 305,358" fill="#fff" stroke="#000" strokeWidth="6"/>
      <polygon points="395,328 450,340 440,360 398,352" fill="#fff" stroke="#000" strokeWidth="6"/>
      <circle cx="335" cy="342" r="11" fill="#00c853"/><circle cx="422" cy="344" r="11" fill="#00c853"/>
      <path d="M292 318 L365 300 M455 318 L388 302" stroke="#000" strokeWidth="13" strokeLinecap="round"/>
      <path d="M375 390 L360 415 L385 418" fill="none" stroke="#000" strokeWidth="6"/>
      <polygon points="332,432 418,428 402,455 348,453" fill="#fff" stroke="#000" strokeWidth="6"/>
      <path d="M357 431 L357 452 M386 430 L386 453" stroke="#000" strokeWidth="4"/>
    </svg>
    <Label dark title="GAYA 1 · SHONEN TAJAM" sub="garis tegas · cel-shading keras · pose aksi"/>
  </AbsoluteFill>
);

/* 2 — STORYBOOK CAT AIR: bulat, pastel, outline cokelat tipis, gradasi lembut */
const Storybook = () => (
  <AbsoluteFill style={{background:"linear-gradient(180deg,#fdf3df 0%,#fde8e0 45%,#e3f2e4 100%)"}}>
    <svg width="720" height="1280" viewBox="0 0 720 1280">
      <defs>
        <radialGradient id="skin2" cx="45%" cy="40%"><stop offset="0%" stopColor="#ffe9d2"/><stop offset="100%" stopColor="#f7c9a3"/></radialGradient>
        <linearGradient id="hair2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a9744f"/><stop offset="100%" stopColor="#7c4f33"/></linearGradient>
        <linearGradient id="sweater2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#bfe8d2"/><stop offset="100%" stopColor="#7fc8a9"/></linearGradient>
        <radialGradient id="shield2" cx="45%" cy="40%"><stop offset="0%" stopColor="#e8bd85"/><stop offset="100%" stopColor="#b07a45"/></radialGradient>
        <filter id="soft2"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      {/* noda cat air latar */}
      <circle cx="120" cy="210" r="130" fill="#f9c6d8" opacity=".45" filter="url(#soft2)"/>
      <circle cx="610" cy="300" r="150" fill="#b7ddf2" opacity=".5" filter="url(#soft2)"/>
      <circle cx="600" cy="900" r="170" fill="#cdeac0" opacity=".55" filter="url(#soft2)"/>
      <circle cx="110" cy="880" r="140" fill="#fbe3ae" opacity=".6" filter="url(#soft2)"/>
      {/* kastil pastel jauh */}
      <g opacity=".85">
        <rect x="520" y="330" width="110" height="150" rx="18" fill="#d9c7ec"/>
        <polygon points="510,340 575,255 640,340" fill="#b79ad9"/>
        <rect x="560" y="405" width="32" height="48" rx="16" fill="#fff3cf"/>
        <rect x="470" y="390" width="62" height="100" rx="14" fill="#e7dbf5"/>
        <polygon points="462,398 501,335 540,398" fill="#c9aee6"/>
      </g>
      {/* awan bulat */}
      <g fill="#ffffff" opacity=".92">
        <ellipse cx="150" cy="330" rx="95" ry="42"/><ellipse cx="215" cy="305" rx="70" ry="48"/>
        <ellipse cx="560" cy="180" rx="105" ry="44"/><ellipse cx="630" cy="155" rx="66" ry="42"/>
        <ellipse cx="360" cy="1075" rx="300" ry="72"/>
      </g>
      {/* pulau mungil */}
      <ellipse cx="360" cy="1010" rx="255" ry="66" fill="#a8d8a8"/>
      <path d="M150 1025 Q360 1180 570 1025 Q500 1120 360 1135 Q220 1120 150 1025Z" fill="#c9a37e" opacity=".85"/>
      {/* kaki mungil */}
      <rect x="300" y="880" width="42" height="105" rx="21" fill="#8a6f9e"/>
      <rect x="382" y="880" width="42" height="105" rx="21" fill="#8a6f9e"/>
      <ellipse cx="312" cy="992" rx="48" ry="24" fill="#e88ca0"/>
      <ellipse cx="414" cy="992" rx="48" ry="24" fill="#e88ca0"/>
      {/* badan bulat sweater */}
      <path d="M245 690 Q250 560 360 548 Q470 560 478 690 Q485 875 405 905 L318 905 Q238 875 245 690Z" fill="url(#sweater2)" stroke="#8a6248" strokeWidth="4"/>
      <path d="M245 760 Q360 800 478 760 L482 825 Q360 868 242 825Z" fill="#ffffff" opacity=".45"/>
      <circle cx="360" cy="705" r="17" fill="#fff3cf" stroke="#8a6248" strokeWidth="3"/>
      {/* lengan melambai lembut */}
      <path d="M262 640 Q165 590 150 480" fill="none" stroke="#7fc8a9" strokeWidth="54" strokeLinecap="round"/>
      <circle cx="148" cy="462" r="34" fill="url(#skin2)" stroke="#8a6248" strokeWidth="4"/>
      <path d="M132 438 Q125 405 145 398 M158 432 Q162 400 180 405" fill="none" stroke="#8a6248" strokeWidth="5" strokeLinecap="round"/>
      {/* perisai bulat kayu */}
      <circle cx="520" cy="745" r="128" fill="url(#shield2)" stroke="#8a6248" strokeWidth="5"/>
      <circle cx="520" cy="745" r="96" fill="none" stroke="#8a6248" strokeWidth="3" opacity=".55"/>
      <path d="M500 645 Q535 705 505 750 Q545 800 520 850" fill="none" stroke="#69d98c" strokeWidth="10" strokeLinecap="round"/>
      <path d="M520 745 Q565 725 592 740 M505 750 Q470 775 452 765" fill="none" stroke="#69d98c" strokeWidth="7" strokeLinecap="round"/>
      <circle cx="520" cy="745" r="24" fill="#a7e8b5" stroke="#8a6248" strokeWidth="3"/>
      {/* kepala bulat besar lembut */}
      <circle cx="360" cy="405" r="158" fill="url(#skin2)" stroke="#8a6248" strokeWidth="4"/>
      <ellipse cx="268" cy="472" rx="38" ry="24" fill="#f6a8b8" opacity=".75"/>
      <ellipse cx="452" cy="472" rx="38" ry="24" fill="#f6a8b8" opacity=".75"/>
      {/* rambut cokelat bergelombang */}
      <path d="M205 400 Q195 245 360 238 Q525 245 515 400 Q470 320 425 368 Q400 300 350 355 Q310 295 275 360 Q235 315 205 400Z" fill="url(#hair2)" stroke="#8a6248" strokeWidth="4"/>
      <circle cx="488" cy="300" r="20" fill="#f6c453"/><circle cx="488" cy="300" r="8" fill="#fff3cf"/>
      {/* wajah dongeng */}
      <ellipse cx="300" cy="430" rx="17" ry="25" fill="#4a3428"/>
      <ellipse cx="420" cy="430" rx="17" ry="25" fill="#4a3428"/>
      <circle cx="306" cy="420" r="6" fill="#fff"/><circle cx="426" cy="420" r="6" fill="#fff"/>
      <path d="M275 398 Q300 386 326 398 M394 398 Q420 386 446 398" fill="none" stroke="#8a6248" strokeWidth="5" strokeLinecap="round"/>
      <path d="M360 455 Q352 472 364 478" fill="none" stroke="#c98a6a" strokeWidth="5" strokeLinecap="round"/>
      <path d="M322 500 Q360 535 398 500 Q360 518 322 500Z" fill="#c96f7b"/>
    </svg>
    <Label title="GAYA 2 · STORYBOOK CAT AIR" sub="bulat · pastel · lembut seperti buku dongeng"/>
  </AbsoluteFill>
);

/* 3 — KARTUN RETRO RUBBER-HOSE: siluet sederhana, badan lentur, warna datar */
const Retro = () => (
  <AbsoluteFill style={{background:"#f7e8c3"}}>
    <svg width="720" height="1280" viewBox="0 0 720 1280">
      {/* matahari geometris + awan flat */}
      <circle cx="585" cy="185" r="82" fill="#e94f37"/>
      <g fill="#fffdf4"><rect x="55" y="150" width="190" height="58" rx="29"/><rect x="105" y="112" width="105" height="58" rx="29"/>
      <rect x="430" y="330" width="170" height="50" rx="25"/></g>
      <polygon points="0,1060 720,1060 720,1280 0,1280" fill="#1d7874"/>
      <ellipse cx="360" cy="1062" rx="330" ry="42" fill="#2aa198"/>
      {/* kaki selang lentur */}
      <path d="M320 835 Q250 930 285 1015" fill="none" stroke="#141414" strokeWidth="34" strokeLinecap="round"/>
      <path d="M405 835 Q500 905 455 1015" fill="none" stroke="#141414" strokeWidth="34" strokeLinecap="round"/>
      <ellipse cx="270" cy="1032" rx="78" ry="34" fill="#e94f37" stroke="#141414" strokeWidth="7"/>
      <ellipse cx="475" cy="1032" rx="78" ry="34" fill="#e94f37" stroke="#141414" strokeWidth="7"/>
      {/* badan oval + celana */}
      <ellipse cx="360" cy="705" rx="128" ry="168" fill="#1d7874" stroke="#141414" strokeWidth="8"/>
      <path d="M238 760 Q360 825 482 760 L470 870 Q360 920 250 870Z" fill="#141414"/>
      <circle cx="322" cy="665" r="16" fill="#f7e8c3"/><circle cx="398" cy="665" r="16" fill="#f7e8c3"/>
      {/* lengan selang melengkung + sarung tangan putih */}
      <path d="M255 650 Q120 610 105 470" fill="none" stroke="#141414" strokeWidth="32" strokeLinecap="round"/>
      <g fill="#fffdf4" stroke="#141414" strokeWidth="7">
        <circle cx="105" cy="445" r="48"/>
        <rect x="62" y="360" width="30" height="72" rx="15"/><rect x="98" y="348" width="30" height="80" rx="15"/><rect x="132" y="368" width="28" height="64" rx="14"/>
      </g>
      <path d="M465 660 Q575 700 560 790" fill="none" stroke="#141414" strokeWidth="32" strokeLinecap="round"/>
      {/* perisai lingkaran flat */}
      <circle cx="548" cy="835" r="112" fill="#e9a13b" stroke="#141414" strokeWidth="9"/>
      <circle cx="548" cy="835" r="78" fill="#f7e8c3" stroke="#141414" strokeWidth="6"/>
      <path d="M525 765 L560 825 L530 870 L575 915" fill="none" stroke="#1d7874" strokeWidth="13" strokeLinejoin="round"/>
      <circle cx="548" cy="835" r="22" fill="#e94f37" stroke="#141414" strokeWidth="6"/>
      {/* kepala oval raksasa */}
      <ellipse cx="360" cy="375" rx="185" ry="205" fill="#fffdf4" stroke="#141414" strokeWidth="9"/>
      {/* rambut tiga helai klasik */}
      <path d="M285 205 Q300 120 360 150 Q355 95 420 130 Q405 185 455 205 Q390 165 360 205 Q325 160 285 205Z" fill="#141414"/>
      {/* mata oval pie-cut */}
      <ellipse cx="300" cy="355" rx="42" ry="72" fill="#fff" stroke="#141414" strokeWidth="7"/>
      <ellipse cx="408" cy="355" rx="42" ry="72" fill="#fff" stroke="#141414" strokeWidth="7"/>
      <polygon points="300,285 342,330 300,355" fill="#141414"/>
      <polygon points="408,285 450,330 408,355" fill="#141414"/>
      <circle cx="315" cy="385" r="15" fill="#141414"/><circle cx="423" cy="385" r="15" fill="#141414"/>
      {/* hidung oval + senyum lebar */}
      <ellipse cx="360" cy="445" rx="34" ry="24" fill="#e94f37" stroke="#141414" strokeWidth="6"/>
      <path d="M255 490 Q360 590 468 490 Q430 575 360 578 Q292 575 255 490Z" fill="#141414"/>
      <path d="M300 545 Q360 578 422 545 Q400 575 360 576 Q322 575 300 545Z" fill="#e94f37"/>
      <circle cx="238" cy="470" r="24" fill="#e94f37" opacity=".65"/>
      <circle cx="485" cy="470" r="24" fill="#e94f37" opacity=".65"/>
    </svg>
    <Label title="GAYA 3 · KARTUN RETRO" sub="rubber-hose · warna datar · siluet sederhana"/>
  </AbsoluteFill>
);

export const AvatarGayaStill = ({variant}) => variant===1 ? <Shonen/> : variant===2 ? <Storybook/> : <Retro/>;
