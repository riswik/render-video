import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame,interpolate} from 'remotion';
const F="'Noto Sans',Arial,sans-serif",INK='#1c2430';
export const DURS=[8.48,12.8,10.87,11.01,12.51,12.37,9.12,11.23];
const GAP=0.7;export const STARTS=[];let acc=0.5;
DURS.forEach(d=>{STARTS.push(acc);acc+=d+GAP;});
export const TOTAL=Math.ceil((acc+1)*30);
const CAPS=[
 [["CANDI SEBESAR",0],["GUNUNG",1]],[["ALAS 123 × 123",0],["METER",1]],
 [["±2 JUTA BATU",1],["ANDESIT",0]],[["KUNCI",0],["EKOR BURUNG",1]],
 [["MAKIN BERAT,",0],["MAKIN RAPAT",1]],[["72 STUPA",1],["BERLUBANG",0]],
 [["STUPA INDUK",0],["Ø 16 METER",1]],[["SALAHNYA DI",0],["CARA NGUNCINYA?",1]]];
function Box({x,y,w,d,h,c1,c2,c3}){const dx=w*.5,dy=w*.29,ex=d*.5,ey=d*.29;
 return <g stroke="#00000022" strokeWidth="1.5">
 <polygon points={`${x-ex},${y+ey} ${x+dx-ex},${y+dy+ey} ${x+dx-ex},${y+dy+ey+h} ${x-ex},${y+ey+h}`} fill={c2}/>
 <polygon points={`${x+dx-ex},${y+dy+ey} ${x+dx},${y+dy} ${x+dx},${y+dy+h} ${x+dx-ex},${y+dy+ey+h}`} fill={c3}/>
 <polygon points={`${x},${y} ${x+dx},${y+dy} ${x+dx-ex},${y+dy+ey} ${x-ex},${y+ey}`} fill={c1}/></g>;}
function Label({x,y,text,color='#16a34a',fs=19,pop=1}){const w=text.length*fs*.62+26;
 return <g transform={`translate(${x} ${y}) scale(${pop})`} filter="url(#sh)"><rect x={-w/2} y="-19" width={w} height="38" rx="19" fill={color}/>
 <text y="7" textAnchor="middle" fontFamily={F} fontWeight="900" fontSize={fs} fill="#fff">{text}</text></g>;}
function Person({x,y,shirt,s=1,walk=0}){const sw=Math.sin(walk)*14;
 return <g transform={`translate(${x} ${y+Math.abs(Math.sin(walk))*-4}) scale(${s})`}>
 <ellipse cx="0" cy="52" rx="20" ry="6" fill="#0003"/>
 <rect x="-13" y="18" width="10" height="32" rx="4" fill="#334155" transform={`rotate(${sw} -8 18)`}/>
 <rect x="4" y="18" width="10" height="32" rx="4" fill="#334155" transform={`rotate(${-sw} 9 18)`}/>
 <rect x="-16" y="-16" width="32" height="38" rx="9" fill={shirt}/>
 <rect x="-26" y="-12" width="10" height="30" rx="5" fill={shirt} transform={`rotate(${18-sw} -21 -12)`}/>
 <rect x="16" y="-12" width="10" height="30" rx="5" fill={shirt} transform={`rotate(${-32+sw} 21 -12)`}/>
 <circle cx="0" cy="-34" r="19" fill="#f2b98a"/><path d="M-19 -38 a19 19 0 0 1 38 0 l0 -4 a19 13 0 0 0 -38 0Z" fill="#1f2937"/>
 <circle cx="-7" cy="-33" r="2.6" fill={INK}/><circle cx="7" cy="-33" r="2.6" fill={INK}/>
 <path d="M-6 -24 q6 5 12 0" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round"/></g>;}
function Tree({x,y,s=1,c='#2f9e44'}){return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-5" y="-8" width="10" height="34" rx="4" fill="#8a5a33"/>
 <circle cx="0" cy="-34" r="30" fill={c}/><circle cx="-24" cy="-16" r="21" fill={c} opacity=".85"/><circle cx="24" cy="-16" r="21" fill={c} opacity=".9"/></g>;}
function Scene({ci,local}){
 const t=local/30;
 const zoom=[1,1.08,1.25,1.45,1.2,1.35,1.5,1.05][ci];
 const z=interpolate(t,[0,2],[zoom*0.92,zoom],{extrapolateRight:'clamp'});
 const panX=Math.sin(t*0.35)*26, panY=[0,-10,30,60,10,-40,-80,0][ci];
 const night=ci===7?interpolate(t,[0,4],[0,0.55],{extrapolateRight:'clamp'}):0;
 const shake=ci===4?Math.sin(t*22)*Math.max(0,3-t)*2.2:0;
 const pop=(d)=>interpolate(t,[d,d+0.35],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const lock=ci===3?interpolate(t,[1,3],[26,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}):0;
 const fall=ci===2?interpolate(t,[0.5,2.5],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}):1;
 return <svg width="720" height="1280" viewBox="0 0 720 1280"><defs>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1c2430" floodOpacity="0.25"/></filter>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd"/><stop offset="1" stopColor="#fef3c7"/></linearGradient></defs>
 <rect width="720" height="1280" fill="url(#sky)"/>
 <circle cx={628-t*6} cy={215} r="42" fill="#fde68a"/>
 <g fill="#ffffffcc"><ellipse cx={110+t*14} cy="215" rx="72" ry="24"/><ellipse cx={610-t*10} cy="250" rx="84" ry="27"/></g>
 <g transform={`translate(${360+panX+shake} ${700+panY}) scale(${z}) translate(-360 -700)`}>
 <polygon points="-200,980 920,800 920,1400 -200,1400" fill="#86c06c"/>
 <polygon points="-200,1040 920,870 920,1400 -200,1400" fill="#74ad5d"/>
 {[0,1,2,3,4,5].map(i=>{const w=600-i*54;const drop=ci===2?(1-fall)*(140-i*16):0;
  return <g key={i} transform={`translate(0 ${-drop})`}><Box x={360-w*0.07} y={900-i*60} w={w} d={w*0.72} h={48}
   c1={i%2?'#9aa3ad':'#aab3bc'} c2={i%2?'#6b7280':'#7c858f'} c3={i%2?'#565e68':'#646d77'}/></g>;})}
 {[0,1,2,3,4,5].map(i=><g key={'r'+i}><rect x={170+i*66} y={1002-i*3} width="52" height="34" rx="4" fill="#8b95a1" stroke="#5b636d" strokeWidth="2" transform="skewY(-4)"/>
 <circle cx={196+i*66} cy={1016-i*3} r="9" fill="none" stroke="#e5e7eb" strokeWidth="3"/></g>)}
 {[0,1,2,3,4,5,6,7].map(i=><rect key={'s'+i} x={330-i*3} y={955-i*52} width={60+i*6} height="20" rx="4" fill="#c3cad1" stroke="#7c858f" strokeWidth="1.5"/>)}
 {[[262,602],[458,602],[305,548],[415,548]].map((p,i)=><g key={'st'+i}>
   <path d={`M${p[0]-42} ${p[1]+58} a42 52 0 0 1 84 0Z`} fill="#8b95a1" stroke="#5b636d" strokeWidth="2"/>
   {[-24,-8,8,24].map(dx=><circle key={dx} cx={p[0]+dx} cy={p[1]+34} r="7" fill={ci===5?'#fde68a':'#47505a'}/>)}
   {[-16,0,16].map(dx=><circle key={'b'+dx} cx={p[0]+dx} cy={p[1]+12} r="6" fill={ci===5?'#fde68a':'#47505a'}/>)}
   <rect x={p[0]-4} y={p[1]-34} width="8" height="30" fill="#6b7280"/></g>)}
 <g><path d="M292 512 a68 82 0 0 1 136 0Z" fill="#9aa3ad" stroke="#5b636d" strokeWidth="2.5"/>
 {[-40,-20,0,20,40].map(dx=><circle key={dx} cx={360+dx} cy={482} r="8" fill="#47505a"/>)}
 <rect x="354" y="388" width="12" height="52" fill="#6b7280"/><circle cx="360" cy="382" r="10" fill="#f59e0b"/></g>
 <Tree x={78} y={1010} s={1.15}/><Tree x={650} y={960} s={1.3} c="#27853a"/><Tree x={600} y={1060} s={.9}/>
 <Person x={470+Math.sin(t*0.8)*30} y={1015} shirt="#ea580c" walk={t*7}/>
 <Person x={540-Math.sin(t*0.6)*24} y={1055} s={.92} shirt="#0ea5e9" walk={t*6+2}/>
 <Person x={405} y={1075} s={.85} shirt="#16a34a" walk={t*5}/>
 </g>
 {night>0&&<rect width="720" height="1280" fill="#1e1b4b" opacity={night}/>}
 {ci>=2&&ci<=4&&<g filter="url(#sh)" transform={`translate(0 ${interpolate(t,[0,0.6],[-30,0],{extrapolateRight:'clamp'})})`}>
  <rect x="36" y="185" width="300" height="205" rx="18" fill="#fff"/>
  <text x="56" y="224" fontFamily={F} fontWeight="900" fontSize="21" fill={INK}>KUNCI EKOR BURUNG</text>
  <path d="M56 248 h82 l16 26 -16 26 h-82Z" fill="#aab3bc" stroke="#5b636d" strokeWidth="2.5"/>
  <g transform={`translate(${lock} 0)`}><path d="M164 248 h82 l-16 26 16 26 h-82 l16-26Z" fill="#7c858f" stroke="#5b636d" strokeWidth="2.5"/></g>
  <path d="M56 312 h82 l16 26 -16 26 h-82Z" fill="#8b95a1" stroke="#5b636d" strokeWidth="2.5"/>
  <g transform={`translate(${lock} 0)`}><path d="M164 312 h82 l-16 26 16 26 h-82 l16-26Z" fill="#646d77" stroke="#5b636d" strokeWidth="2.5"/></g>
  <text x="56" y="384" fontFamily={F} fontWeight="800" fontSize="17" fill="#dc2626">tanpa semen, saling mengunci</text></g>}
 <Label x={360} y={222} text="±2 JUTA BATU" pop={pop(0.4)}/>
 <Label x={585} y={430} text="TANPA SEMEN" color="#dc2626" pop={pop(1.1)}/>
 <Label x={150} y={430} text="TAHUN 800-AN" color="#2563eb" pop={pop(1.8)}/>
 {ci===1&&<Label x={360} y={1085} text="123 × 123 M · TINGGI 35 M" color="#7c3aed" pop={pop(2)}/>}
 {ci===5&&<Label x={360} y={300} text="72 STUPA · 6+3 TERAS" color="#d97706" pop={pop(1)}/>}
 {ci===6&&<Label x={360} y={270} text="Ø ±16 METER" color="#d97706" pop={pop(1)}/>}
 <g filter="url(#sh)"><rect x="34" y="34" width="652" height="118" rx="20" fill="#fffffff5"/>
 <rect x="34" y="34" width="14" height="118" rx="7" fill="#d97706"/>
 <text x="70" y="76" fontFamily={F} fontWeight="900" fontSize="19" letterSpacing="3" fill="#d97706">SEJARAH DIBEDAH · {ci+1}/8</text>
 <text x="68" y="118" fontFamily={F} fontWeight="900" fontSize="40" fill={INK}>Borobudur Tanpa Semen</text>
 <text x="70" y="143" fontFamily={F} fontWeight="700" fontSize="19" fill="#5a6572">candi raksasa, batunya cuma dikunci</text></g>
 {(()=>{const parts=CAPS[ci];const widths=parts.map(p=>p[0].length*20.5+18);
  const total=widths.reduce((a,b)=>a+b,0)+10*(parts.length-1);let x=360-total/2;const y=1150;
  return <g filter="url(#sh)"><rect x={360-total/2-20} y={y-42} width={total+40} height="62" rx="31" fill="#fffffff2"/>
  {parts.map((p,i)=>{const w=widths[i];const el=<g key={i}>{p[1]===1&&<rect x={x-3} y={y-33} width={w} height="46" rx="9" fill="#ffe66d"/>}
  <text x={x+7} y={y+2} fontFamily={F} fontWeight="900" fontSize="30" fill={INK}>{p[0]}</text></g>;x+=w+10;return el;})}</g>;})()}
 </svg>;
}
export function BorobudurFull(){
 const frame=useCurrentFrame();const t=frame/30;
 let ci=0;STARTS.forEach((s,i)=>{if(t>=s)ci=i;});
 const local=frame-Math.round(STARTS[ci]*30);
 return <AbsoluteFill style={{background:'#bae6fd'}}>
  <Scene ci={ci} local={Math.max(0,local)}/>
  <Audio src={staticFile('audio/musik.wav')} volume={0.13}/>
  {STARTS.map((s,i)=><Sequence key={i} from={Math.round(s*30)} durationInFrames={Math.ceil(DURS[i]*30)+10}>
   <Audio src={staticFile(`audio/bab${i+1}.mp3`)} volume={1}/></Sequence>)}
 </AbsoluteFill>;
}
