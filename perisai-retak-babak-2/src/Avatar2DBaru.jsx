import React from "react";
import {AbsoluteFill} from "remotion";

const INK = "#35253d";
const SKIN = "#ffd8b8";
const SKIN_SH = "#f2b48c";

const Bg = ({v}) => {
  const skies = [
    ["#2b2a6e", "#7b4b9e", "#ff9e7d"],
    ["#171638", "#46306e", "#8a5aa8"],
    ["#3a7bd5", "#7ec8f7", "#ffe3f1"],
  ][v - 1];
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280">
      <defs>
        <linearGradient id={`sky${v}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skies[0]} /><stop offset=".55" stopColor={skies[1]} /><stop offset="1" stopColor={skies[2]} />
        </linearGradient>
        <radialGradient id={`glow${v}`} cx=".5" cy=".42" r=".55">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="720" height="1280" fill={`url(#sky${v})`} />
      <rect width="720" height="1280" fill={`url(#glow${v})`} />
      {v !== 3 && [[70,120],[150,70],[610,90],[660,210],[90,300],[560,300],[330,60]].map(([x,y],i)=>(
        <path key={i} d={`M${x} ${y-9} L${x+3} ${y-3} L${x+9} ${y} L${x+3} ${y+3} L${x} ${y+9} L${x-3} ${y+3} L${x-9} ${y} L${x-3} ${y-3}Z`} fill="#fff" opacity=".85"/>
      ))}
      <circle cx={v===3?610:105} cy="150" r="46" fill={v===3?"#fff3a6":"#f6ead2"} opacity=".95"/>
      {/* distant floating islands + castle */}
      <g opacity=".92">
        <path d="M28 470 L190 470 L150 545 L105 610 L72 540Z" fill="#4a3a63"/>
        <ellipse cx="110" cy="468" rx="88" ry="20" fill="#5f9e6e"/>
        <path d="M62 468 V390 L84 360 L106 390 V468Z M112 468 V350 L136 316 L160 350 V468Z" fill="#6b5a8f"/>
        <path d="M54 392 L84 352 L114 392Z M104 352 L136 306 L168 352Z" fill="#4b2f73"/>
        <rect x="128" y="386" width="15" height="24" rx="7" fill="#ffe28a"/>
        <rect x="76" y="414" width="13" height="20" rx="6" fill="#ffe28a"/>
        <path d="M540 430 L700 430 L660 505 L612 565 L580 500Z" fill="#4a3a63"/>
        <ellipse cx="620" cy="428" rx="86" ry="19" fill="#5f9e6e"/>
        <path d="M586 428 L606 340 L628 428Z M626 428 L652 366 L676 428Z" fill="#39d6c0" opacity=".9"/>
        <path d="M606 340 L618 428 L594 428Z" fill="#8ff5e4"/>
      </g>
      {/* tiny dragon */}
      <g transform={`translate(${v===2?545:560} 205) scale(.9)`} fill="#2f9db8" stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <path d="M0 30 Q34 2 66 24 Q92 8 104 30 Q76 34 70 52 Q38 66 8 52Z"/>
        <path d="M18 22 Q-16 -28 -44 -18 Q-24 8 -8 34Z" fill="#7fd8e8"/>
        <path d="M70 18 Q96 -30 122 -20 Q104 8 86 32Z" fill="#7fd8e8"/>
        <circle cx="88" cy="30" r="4" fill={INK} stroke="none"/>
        <path d="M8 48 Q-28 62 -40 88 Q-8 78 16 62Z"/>
      </g>
      {/* clouds */}
      {[[90,1010,1],[610,960,.85],[360,1160,1.25],[80,760,.6],[650,720,.55]].map(([x,y,s],i)=>(
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".82">
          <ellipse cx="0" cy="0" rx="82" ry="30"/><ellipse cx="-48" cy="8" rx="52" ry="23"/><ellipse cx="50" cy="8" rx="56" ry="24"/><ellipse cx="2" cy="-18" rx="48" ry="27"/>
        </g>
      ))}
      {/* main island */}
      <path d="M92 1085 L628 1085 L545 1185 L430 1268 L360 1280 L285 1195 L170 1175Z" fill="#5b476e"/>
      <path d="M92 1085 L628 1085 L580 1140 L150 1140Z" fill="#6f5a82" opacity=".7"/>
      <ellipse cx="360" cy="1082" rx="272" ry="42" fill="#69b56f"/>
      <ellipse cx="360" cy="1072" rx="248" ry="34" fill="#83cc7d"/>
      {[[150,1062],[215,1088],[520,1065],[585,1090],[300,1058]].map(([x,y],i)=>(
        <g key={i}><path d={`M${x} ${y} q4 -18 10 -22 M${x+10} ${y} q-2 -16 -9 -21`} stroke="#3e8f4f" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <circle cx={x+12} cy={y-24} r="6" fill={i%2?"#ff8fb5":"#ffe28a"}/></g>
      ))}
      {/* crystals foreground sides */}
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <path d="M52 1080 L82 950 L116 1080Z" fill="#35d0ba"/><path d="M82 950 L94 1080 L66 1080Z" fill="#8ff5e4"/>
        <path d="M604 1080 L640 930 L678 1080Z" fill="#9b5de5"/><path d="M640 930 L654 1080 L622 1080Z" fill="#c99aff"/>
      </g>
    </svg>
  );
};

const Face = ({eye="#2e7d5b", wink=false, open=false, brow="#5b3a29", ears=true}) => (
  <g>
    {/* ears */}
    {ears && <><ellipse cx="276" cy="392" rx="12" ry="20" fill={SKIN} stroke={INK} strokeWidth="4"/>
    <ellipse cx="444" cy="392" rx="12" ry="20" fill={SKIN} stroke={INK} strokeWidth="4"/></>}
    {/* face shape: soft jaw, tapered chin */}
    <path d="M278 300 Q278 205 360 200 Q442 205 442 300 Q442 385 408 432 Q386 462 360 464 Q334 462 312 432 Q278 385 278 300Z" fill={SKIN} stroke={INK} strokeWidth="5"/>
    <path d="M278 300 Q278 385 312 432 Q292 380 292 300 Q292 240 318 216 Q278 235 278 300Z" fill={SKIN_SH} opacity=".35"/>
    {/* brows */}
    <path d="M300 338 Q322 326 344 336" stroke={brow} strokeWidth="7" fill="none" strokeLinecap="round"/>
    <path d="M376 336 Q398 326 420 338" stroke={brow} strokeWidth="7" fill="none" strokeLinecap="round"/>
    {/* eyes */}
    {[322,398].map((cx,i)=> (wink && i===1) ? (
      <path key={cx} d={`M${cx-24} 372 Q${cx} 386 ${cx+24} 372`} stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round"/>
    ) : (
      <g key={cx}>
        <path d={`M${cx-26} 372 Q${cx-14} 346 ${cx+2} 345 Q${cx+20} 347 ${cx+26} 370 Q${cx+14} 390 ${cx-2} 390 Q${cx-18} 389 ${cx-26} 372Z`} fill="#fff"/>
        <ellipse cx={cx} cy="368" rx="15" ry="19" fill={eye}/>
        <ellipse cx={cx} cy="370" rx="6.5" ry="10" fill="#241a2e"/>
        <circle cx={cx-5} cy="359" r="4.6" fill="#fff"/>
        <circle cx={cx+6} cy="379" r="2.6" fill="#fff" opacity=".9"/>
        <path d={`M${cx-28} 370 Q${cx-18} 342 ${cx+3} 341 Q${cx+23} 343 ${cx+28} 368`} stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round"/>
        <path d={`M${cx-28} 368 l-11 -8 M${cx+28} 366 l11 -9`} stroke={INK} strokeWidth="6" strokeLinecap="round"/>
        <path d={`M${cx-18} 388 Q${cx} 396 ${cx+18} 387`} stroke="#c98a6b" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      </g>
    ))}
    {/* nose + mouth + blush */}
    <path d="M363 390 q5 10 -2 16" stroke="#d98d63" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
    {open ? (
      <g><path d="M334 424 Q360 458 388 424 Q384 452 360 454 Q338 452 334 424Z" fill="#8c3b4a" stroke={INK} strokeWidth="4"/>
      <path d="M344 442 Q360 432 378 442 Q372 453 360 453 Q349 453 344 442Z" fill="#ff8fa3"/></g>
    ) : (
      <path d="M338 426 Q360 442 384 425" stroke="#a34a56" strokeWidth="6" fill="none" strokeLinecap="round"/>
    )}
    <ellipse cx="302" cy="410" rx="20" ry="10" fill="#ff9d9d" opacity=".55"/>
    <ellipse cx="418" cy="410" rx="20" ry="10" fill="#ff9d9d" opacity=".55"/>
  </g>
);

const ShieldWood = ({x,y,s=1,rot=-6}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r="118" fill="#57e389" opacity=".28"/>
    <path d="M0 -112 Q78 -96 104 -52 Q104 48 0 116 Q-104 48 -104 -52 Q-78 -96 0 -112Z" fill="#9a6238" stroke={INK} strokeWidth="7" strokeLinejoin="round"/>
    <path d="M-62 -88 Q-70 20 -38 82 M0 -108 V112 M62 -88 Q70 20 38 82" stroke="#6f4023" strokeWidth="6" fill="none"/>
    <path d="M0 -112 Q78 -96 104 -52 Q104 48 0 116 Q70 30 66 -60 Q48 -96 0 -112Z" fill="#c0834d" opacity=".65"/>
    <path d="M-104 -52 Q0 -78 104 -52 L104 -28 Q0 -54 -104 -28Z" fill="#7c4c28"/>
    <circle r="34" fill="#5b3a24" stroke="#d9a05b" strokeWidth="7"/>
    <path d="M-18 -70 L8 -34 L-12 -8 L22 28 L4 72" stroke="#5cff8f" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 -34 L42 -48 M-12 -8 L-46 4 M22 28 L52 22" stroke="#5cff8f" strokeWidth="5" fill="none" strokeLinecap="round"/>
    {[[-78,-62],[78,-62],[-84,28],[84,28]].map(([cx,cy],i)=><circle key={i} cx={cx} cy={cy} r="8" fill="#d9a05b" stroke={INK} strokeWidth="3"/>)}
  </g>
);

const ShieldCrystal = ({x,y,s=1,rot=6}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r="122" fill="#57e389" opacity=".3"/>
    <path d="M0 -122 L76 -72 L96 18 L0 124 L-96 18 L-76 -72Z" fill="#1fae7a" stroke={INK} strokeWidth="7" strokeLinejoin="round"/>
    <path d="M0 -122 L76 -72 L34 10 L0 124Z" fill="#4fe0ae"/>
    <path d="M0 -122 L-76 -72 L-34 10 L0 124Z" fill="#15956b"/>
    <path d="M-76 -72 L76 -72 L34 10 L-34 10Z" fill="#8ff5cf" opacity=".8"/>
    <path d="M0 -82 L42 -34 L0 78 L-42 -34Z" fill="#d8fff0" opacity=".85"/>
    <path d="M0 -82 L42 -34 L0 10Z M0 10 L42 -34 L0 78Z" fill="#63e6b8"/>
    <path d="M-58 -96 L-30 -40 M58 -96 L34 -34" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".7"/>
  </g>
);

const ShieldFlower = ({x,y,s=1,rot=-5}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r="118" fill="#ff9ed2" opacity=".3"/>
    {[0,60,120,180,240,300].map(a=>(
      <ellipse key={a} cx="0" cy="-72" rx="42" ry="66" transform={`rotate(${a})`} fill="#ff8fc7" stroke={INK} strokeWidth="6"/>
    ))}
    {[30,90,150,210,270,330].map(a=>(
      <ellipse key={a} cx="0" cy="-52" rx="30" ry="48" transform={`rotate(${a})`} fill="#ffc2df"/>
    ))}
    <circle r="52" fill="#ffe28a" stroke={INK} strokeWidth="6"/>
    <path d="M0 -38 L14 -12 L42 -10 L20 8 L28 36 L0 20 L-28 36 L-20 8 L-42 -10 L-14 -12Z" fill="#57e389" stroke={INK} strokeWidth="4" strokeLinejoin="round"/>
    <circle r="10" fill="#fff"/>
  </g>
);

const Hand = ({x,y,rot=0,fingers=true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M-20 18 Q-26 -16 -8 -24 Q0 -34 10 -24 Q26 -18 22 16 Q18 34 0 34 Q-17 34 -20 18Z" fill={SKIN} stroke={INK} strokeWidth="5"/>
    {fingers && <path d="M-12 -20 V2 M1 -27 V4 M13 -20 V2" stroke="#d98d63" strokeWidth="4" strokeLinecap="round"/>}
  </g>
);

/* ---------- 1: gadis kepang cokelat, jaket kuning ---------- */
const GirlBraid = () => (
  <g>
    {/* long hair behind */}
    <path d="M262 330 Q246 180 360 168 Q474 180 458 330 Q478 520 448 700 Q430 760 398 724 Q420 560 414 430 L306 430 Q300 560 322 724 Q290 760 272 700 Q242 520 262 330Z" fill="#6b3d22" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M286 250 Q272 470 292 680 M434 250 Q448 470 428 680" stroke="#8a5630" strokeWidth="10" fill="none" strokeLinecap="round" opacity=".8"/>
    {/* legs */}
    <path d="M318 842 L306 1018 Q305 1042 330 1042 L348 1042 L356 856Z" fill={SKIN} stroke={INK} strokeWidth="5"/>
    <path d="M386 856 L402 1036 Q406 1058 430 1052 L446 1046 L420 838Z" fill={SKIN} stroke={INK} strokeWidth="5"/>
    <path d="M304 1002 h48 l2 34 h-52Z M400 998 l48 -8 6 34 -50 10Z" fill="#fff" stroke={INK} strokeWidth="4"/>
    <path d="M296 1032 h62 q24 4 22 24 q-1 16 -24 16 h-66 q-14 0 -12 -18 q2 -18 18 -22Z" fill="#7c4c28" stroke={INK} strokeWidth="5"/>
    <path d="M398 1028 l58 -10 q22 0 26 18 q3 16 -20 20 l-64 8 q-14 1 -13 -16 q1 -16 13 -20Z" fill="#7c4c28" stroke={INK} strokeWidth="5"/>
    {/* skirt */}
    <path d="M292 742 L428 742 L462 872 Q360 902 258 872Z" fill="#2f3a6e" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M318 752 L306 876 M360 756 V888 M402 752 L416 876" stroke="#1d2549" strokeWidth="6"/>
    <path d="M292 742 L428 742 L436 782 L284 782Z" fill="#46539a"/>
    {/* torso: inner shirt + open yellow jacket */}
    <path d="M302 505 Q360 482 418 505 L428 748 L292 748Z" fill="#fff7ea" stroke={INK} strokeWidth="5"/>
    <path d="M330 500 L360 560 L390 500 L398 748 L322 748Z" fill="#1f9d8f"/>
    <path d="M360 560 l-14 26 h28Z" fill="#57e389"/>
    <path d="M302 505 Q268 518 258 575 L276 752 Q300 766 326 752 L330 560 Q322 520 302 505Z" fill="#ffc93c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M418 505 Q452 518 462 575 L444 752 Q420 766 394 752 L390 560 Q398 520 418 505Z" fill="#ffc93c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M302 505 L330 560 L322 620 L286 545Z M418 505 L390 560 L398 620 L434 545Z" fill="#f0a51f" stroke={INK} strokeWidth="4" strokeLinejoin="round"/>
    <rect x="282" y="676" width="38" height="34" rx="7" fill="#f0a51f" stroke={INK} strokeWidth="4"/>
    <rect x="400" y="676" width="38" height="34" rx="7" fill="#f0a51f" stroke={INK} strokeWidth="4"/>
    {/* left arm to shield, right arm waving */}
    <path d="M272 545 Q205 590 188 672 Q184 700 212 706 Q238 710 246 684 Q258 628 300 592Z" fill="#ffc93c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M448 545 Q522 500 548 420 Q558 392 532 382 Q508 374 496 402 Q472 462 420 492Z" fill="#ffc93c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <Hand x={540} y={372} rot={18}/>
    {/* neck + face */}
    <path d="M336 430 h48 v58 q-24 18 -48 0Z" fill={SKIN} stroke={INK} strokeWidth="4"/>
    <path d="M336 430 h48 v24 q-24 14 -48 0Z" fill={SKIN_SH}/>
    <Face eye="#2e9d6b" open brow="#5b3a29"/>
    {/* bangs layered */}
    <path d="M270 330 Q258 190 360 176 Q462 190 450 330 Q438 262 408 246 Q420 292 402 318 Q386 258 352 244 Q366 292 344 320 Q326 260 300 250 Q306 296 288 322 Q274 356 270 330Z" fill="#7c4a28" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M292 238 Q330 202 392 206 M316 262 Q350 232 404 240" stroke="#a06a3a" strokeWidth="8" fill="none" strokeLinecap="round"/>
    <path d="M268 300 Q252 430 276 540 Q292 470 290 360Z M452 300 Q468 430 444 540 Q428 470 430 360Z" fill="#7c4a28" stroke={INK} strokeWidth="5" strokeLinejoin="round"/>
    {/* flower hairpin */}
    <g transform="translate(438 252)">{[0,72,144,216,288].map(a=><ellipse key={a} cx="0" cy="-15" rx="11" ry="17" transform={`rotate(${a})`} fill="#ff8fc7" stroke={INK} strokeWidth="3"/>)}<circle r="8" fill="#ffe28a" stroke={INK} strokeWidth="3"/></g>
    {/* side braid over shoulder */}
    <g stroke={INK} strokeWidth="5">
      {[[450,496],[464,542],[452,590],[466,636],[454,680]].map(([x,y],i)=>(
        <ellipse key={i} cx={x} cy={y} rx="24" ry="31" transform={`rotate(${i%2?24:-24} ${x} ${y})`} fill={i%2?"#7c4a28":"#8a5630"}/>
      ))}
    </g>
    <path d="M442 736 q16 26 34 4 q-4 34 -20 44 q-14 -16 -14 -48Z" fill="#ff5d7a" stroke={INK} strokeWidth="4"/>
    <ShieldWood x={168} y={742} s={.98}/>
    <Hand x={238} y={700} rot={-24} fingers={false}/>
  </g>
);

/* ---------- 2: pemuda rambut perak, jubah ungu ---------- */
const SilverYouth = () => (
  <g>
    {/* cloak behind */}
    <path d="M262 500 Q210 700 226 1010 Q300 1062 360 1028 Q420 1062 494 1010 Q510 700 458 500 Q360 452 262 500Z" fill="#4b2f73" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M286 540 Q258 760 272 990 M434 540 Q462 760 448 990" stroke="#6a45a3" strokeWidth="12" fill="none" strokeLinecap="round"/>
    {/* long silver hair behind */}
    <path d="M268 320 Q258 180 360 170 Q462 180 452 320 Q470 520 446 700 Q428 748 404 706 Q424 540 416 428 L304 428 Q296 540 316 706 Q292 748 274 700 Q250 520 268 320Z" fill="#cfd6e8" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M292 240 Q282 480 300 670 M428 240 Q438 480 420 670" stroke="#9aa6c4" strokeWidth="9" fill="none" strokeLinecap="round"/>
    {/* legs + boots */}
    <path d="M316 800 L310 1010 h44 L358 812Z M384 812 L398 1010 h44 L418 800Z" fill="#2b2b45" stroke={INK} strokeWidth="5"/>
    <path d="M300 1002 h62 v58 q0 16 -18 16 h-58 q-16 0 -13 -18 l8 -40 q3 -16 19 -16Z" fill="#3a2b52" stroke={INK} strokeWidth="5"/>
    <path d="M390 1002 h62 q16 0 19 16 l8 40 q3 18 -13 18 h-58 q-18 0 -18 -16Z" fill="#3a2b52" stroke={INK} strokeWidth="5"/>
    <path d="M300 1002 h62 v18 h-62Z M390 1002 h62 v18 h-62Z" fill="#d9a05b"/>
    {/* torso outfit */}
    <path d="M300 500 Q360 478 420 500 L432 810 L288 810Z" fill="#34345c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M360 492 L330 810 h60Z" fill="#23233f"/>
    <path d="M300 500 L360 570 L420 500 L408 462 Q360 486 312 462Z" fill="#6a45a3" stroke={INK} strokeWidth="5" strokeLinejoin="round"/>
    <path d="M312 462 Q360 486 408 462 L398 500 Q360 520 322 500Z" fill="#d9a05b"/>
    <circle cx="360" cy="548" r="17" fill="#57e389" stroke={INK} strokeWidth="4"/>
    <path d="M360 534 l9 14 -9 14 -9 -14Z" fill="#d8fff0"/>
    <rect x="292" y="712" width="136" height="34" rx="9" fill="#4b2f73" stroke={INK} strokeWidth="5"/>
    <rect x="338" y="716" width="44" height="27" rx="6" fill="#d9a05b" stroke={INK} strokeWidth="4"/>
    <path d="M316 590 h34 M370 590 h34 M316 640 h34 M370 640 h34" stroke="#d9a05b" strokeWidth="6" strokeLinecap="round"/>
    {/* arms: left glowing orb, right to crystal shield */}
    <path d="M300 528 Q224 566 196 648 Q186 678 214 688 Q240 696 252 668 Q276 612 322 584Z" fill="#34345c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M420 528 Q496 566 520 640 Q530 670 502 680 Q476 688 464 660 Q444 606 398 584Z" fill="#34345c" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <circle cx="198" cy="646" r="42" fill="#57e389" opacity=".35"/>
    <circle cx="198" cy="646" r="24" fill="#8ff5cf" stroke={INK} strokeWidth="4"/>
    <path d="M186 632 q12 -12 26 -2" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round"/>
    <Hand x={210} y={692} rot={-14}/>
    {/* neck + face */}
    <path d="M336 430 h48 v56 q-24 18 -48 0Z" fill={SKIN} stroke={INK} strokeWidth="4"/>
    <path d="M336 430 h48 v24 q-24 14 -48 0Z" fill={SKIN_SH}/>
    <Face eye="#7b4b9e" brow="#8a93ad" ears={false}/>
    {/* silver bangs, sharper */}
    <path d="M266 348 Q252 180 360 168 Q468 180 454 348 Q448 276 420 254 Q432 322 408 346 Q396 278 366 260 Q380 326 354 350 Q340 282 312 264 Q322 328 298 348 Q278 376 266 348Z" fill="#dde4f2" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M292 232 Q336 196 402 204 M318 258 Q356 228 410 238" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round"/>
    <path d="M266 300 Q248 450 274 580 Q292 480 290 356Z M454 300 Q472 450 446 580 Q428 480 430 356Z" fill="#cfd6e8" stroke={INK} strokeWidth="5" strokeLinejoin="round"/>
    <path d="M360 196 l13 22 -13 22 -13 -22Z" fill="#57e389" stroke={INK} strokeWidth="4"/>
    <ShieldCrystal x={548} y={748} s={.98}/>
    <Hand x={478} y={692} rot={20} fingers={false}/>
  </g>
);

/* ---------- 3: anak perempuan pink sanggul dua ---------- */
const PinkGirl = () => (
  <g>
    {/* twin tails behind */}
    <path d="M282 300 Q196 380 204 600 Q208 720 252 776 Q286 716 292 600 Q296 440 306 350Z" fill="#ff7fb8" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M438 300 Q524 380 516 600 Q512 720 468 776 Q434 716 428 600 Q424 440 414 350Z" fill="#ff7fb8" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M248 400 Q232 580 256 716 M472 400 Q488 580 464 716" stroke="#ffb2d4" strokeWidth="11" fill="none" strokeLinecap="round"/>
    {/* legs */}
    <path d="M320 838 L312 1006 q0 24 26 24 h16 l4 -176Z M388 854 l14 172 q2 24 28 20 l14 -3 -24 -214Z" fill={SKIN} stroke={INK} strokeWidth="5"/>
    <path d="M310 972 h46 v40 h-48Z M398 966 l46 -6 6 40 -48 8Z" fill="#fff" stroke={INK} strokeWidth="4"/>
    <path d="M302 1006 h60 q24 2 24 24 q0 18 -24 18 h-68 q-16 0 -13 -20 q3 -20 21 -22Z" fill="#ff5d8f" stroke={INK} strokeWidth="5"/>
    <path d="M396 1000 l58 -8 q24 0 28 20 q3 18 -20 22 l-66 8 q-16 2 -15 -18 q1 -20 15 -24Z" fill="#ff5d8f" stroke={INK} strokeWidth="5"/>
    <path d="M318 1018 h44 M412 1010 l44 -6" stroke="#fff" strokeWidth="7" strokeLinecap="round"/>
    {/* skirt */}
    <path d="M296 730 L424 730 L468 856 Q360 890 252 856Z" fill="#7b4b9e" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M322 742 L308 862 M360 746 V876 M398 742 L414 862" stroke="#5a3378" strokeWidth="6"/>
    <path d="M252 856 Q360 890 468 856 L460 824 Q360 856 260 824Z" fill="#ffc2df"/>
    {/* hoodie */}
    <path d="M300 500 Q360 476 420 500 L434 738 L286 738Z" fill="#9b5de5" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M318 492 Q360 528 402 492 L414 548 Q360 584 306 548Z" fill="#7b3fc4" stroke={INK} strokeWidth="5" strokeLinejoin="round"/>
    <path d="M338 548 v54 M382 548 v54" stroke="#fff" strokeWidth="7" strokeLinecap="round"/>
    <circle cx="338" cy="608" r="7" fill="#ffe28a"/><circle cx="382" cy="608" r="7" fill="#ffe28a"/>
    <path d="M360 612 q-34 -30 -58 -6 q-20 22 4 44 q24 20 54 34 q30 -14 54 -34 q24 -22 4 -44 q-24 -24 -58 6Z" fill="#ff8fc7" stroke={INK} strokeWidth="5" strokeLinejoin="round"/>
    <rect x="312" y="690" width="96" height="44" rx="12" fill="#7b3fc4" stroke={INK} strokeWidth="4"/>
    {/* arms: left peace, right to flower shield */}
    <path d="M302 532 Q226 500 192 424 Q180 396 206 384 Q230 374 244 402 Q274 462 330 486Z" fill="#9b5de5" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M418 532 Q494 574 518 650 Q528 680 500 690 Q474 698 462 670 Q440 614 390 586Z" fill="#9b5de5" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <g transform="translate(196 362)">
      <path d="M-8 34 Q-22 4 -12 -28 M14 34 Q24 2 18 -30" stroke={SKIN} strokeWidth="17" strokeLinecap="round" fill="none"/>
      <path d="M-8 34 Q-22 4 -12 -28 M14 34 Q24 2 18 -30" stroke={INK} strokeWidth="21" strokeLinecap="round" fill="none" opacity="0"/>
      <ellipse cx="2" cy="38" rx="24" ry="20" fill={SKIN} stroke={INK} strokeWidth="5"/>
    </g>
    {/* neck + face */}
    <path d="M336 430 h48 v56 q-24 18 -48 0Z" fill={SKIN} stroke={INK} strokeWidth="4"/>
    <path d="M336 430 h48 v24 q-24 14 -48 0Z" fill={SKIN_SH}/>
    <Face eye="#d94f8f" wink open brow="#a34a6b" ears={false}/>
    {/* pink bangs */}
    <path d="M266 346 Q254 186 360 174 Q466 186 454 346 Q446 280 414 262 Q428 320 404 346 Q392 282 356 264 Q372 324 346 350 Q330 284 300 268 Q310 326 288 348 Q274 374 266 346Z" fill="#ff8fc7" stroke={INK} strokeWidth="6" strokeLinejoin="round"/>
    <path d="M294 236 Q332 202 394 206 M318 260 Q352 232 406 240" stroke="#ffc2df" strokeWidth="8" fill="none" strokeLinecap="round"/>
    {/* twin buns */}
    {[262,458].map(cx=>(
      <g key={cx}>
        <circle cx={cx} cy="216" r="58" fill="#ff8fc7" stroke={INK} strokeWidth="6"/>
        <path d={`M${cx-38} 196 q38 -34 76 0 M${cx-42} 228 q42 -30 84 0`} stroke="#ffb2d4" strokeWidth="9" fill="none" strokeLinecap="round"/>
        <path d={`M${cx} 262 l-22 30 h44Z`} fill="#57e389" stroke={INK} strokeWidth="4" strokeLinejoin="round"/>
      </g>
    ))}
    <g transform="translate(438 268)">{[0,72,144,216,288].map(a=><ellipse key={a} cx="0" cy="-14" rx="10" ry="16" transform={`rotate(${a})`} fill="#fff" stroke={INK} strokeWidth="3"/>)}<circle r="7" fill="#ffe28a" stroke={INK} strokeWidth="3"/></g>
    <ShieldFlower x={552} y={756} s={.92}/>
    <Hand x={482} y={700} rot={20} fingers={false}/>
  </g>
);

const NAMES = [
  ["NARA", "Gadis kepang · jaket kuning"],
  ["KAEL", "Rambut perak · jubah ungu"],
  ["MIO", "Sanggul pink · hoodie ungu"],
];

export const Avatar2DBaruStill = ({variant = 1}) => (
  <AbsoluteFill style={{backgroundColor: "#222"}}>
    <Bg v={variant} />
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{position: "absolute", inset: 0}}>
      <ellipse cx="360" cy="1086" rx="190" ry="26" fill="#000" opacity=".22"/>
      {variant === 1 && <GirlBraid />}
      {variant === 2 && <SilverYouth />}
      {variant === 3 && <PinkGirl />}
      <g>
        <rect x="150" y="1136" width="420" height="104" rx="26" fill="#1d1530" opacity=".88"/>
        <rect x="150" y="1136" width="420" height="104" rx="26" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2"/>
        <text x="360" y="1186" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="44" fill="#fff" letterSpacing="4">{NAMES[variant-1][0]}</text>
        <text x="360" y="1222" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="25" fill="#ffd9ec">{NAMES[variant-1][1]}</text>
      </g>
    </svg>
  </AbsoluteFill>
);
