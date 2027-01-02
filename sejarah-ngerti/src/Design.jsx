import React from 'react';
import {AbsoluteFill} from 'remotion';
const F="'Noto Sans',Arial,sans-serif";const INK='#1c2430';
/* iso helpers: top face rhombus + left/right faces */
function Box({x,y,w,d,h,c1,c2,c3,stroke='#00000022'}){
 const dx=w*0.5,dy=w*0.29,ex=d*0.5,ey=d*0.29;
 const T=`${x},${y} ${x+dx},${y+dy} ${x+dx-ex},${y+dy+ey} ${x-ex},${y+ey}`;
 const L=`${x-ex},${y+ey} ${x+dx-ex},${y+dy+ey} ${x+dx-ex},${y+dy+ey+h} ${x-ex},${y+ey+h}`;
 const R=`${x+dx-ex},${y+dy+ey} ${x+dx},${y+dy} ${x+dx},${y+dy+h} ${x+dx-ex},${y+dy+ey+h}`;
 return <g stroke={stroke} strokeWidth="1.5"><polygon points={L} fill={c2}/><polygon points={R} fill={c3}/><polygon points={T} fill={c1}/></g>;
}
function Label({x,y,text,color='#16a34a',fs=19}){
 const w=text.length*fs*0.62+26;
 return <g filter="url(#sh)"><rect x={x-w/2} y={y-19} width={w} height="38" rx="19" fill={color}/>
 <text x={x} y={y+7} textAnchor="middle" fontFamily={F} fontWeight="900" fontSize={fs} fill="#fff">{text}</text></g>;
}
function Caption({parts,y=1150}){
 const widths=parts.map(p=>p[0].length*20.5+18);const total=widths.reduce((a,b)=>a+b,0)+10*(parts.length-1);
 let x=360-total/2;
 return <g filter="url(#sh)"><rect x={360-total/2-20} y={y-42} width={total+40} height="62" rx="31" fill="#fffffff2"/>
 {parts.map((p,i)=>{const w=widths[i];const el=<g key={i}>{p[1]&&<rect x={x-3} y={y-33} width={w} height="46" rx="9" fill="#ffe66d"/>}
 <text x={x+7} y={y+2} fontFamily={F} fontWeight="900" fontSize="30" fill={INK}>{p[0]}</text></g>;x+=w+10;return el;})}</g>;
}
function Title({kicker,title,sub,color}){
 return <g filter="url(#sh)"><rect x="34" y="34" width="652" height="118" rx="20" fill="#fffffff5"/>
 <rect x="34" y="34" width="14" height="118" rx="7" fill={color}/>
 <text x="70" y="76" fontFamily={F} fontWeight="900" fontSize="19" letterSpacing="3" fill={color}>{kicker}</text>
 <text x="68" y="118" fontFamily={F} fontWeight="900" fontSize="40" fill={INK}>{title}</text>
 <text x="70" y="143" fontFamily={F} fontWeight="700" fontSize="19" fill="#5a6572">{sub}</text></g>;
}
function Person({x,y,skin='#f2b98a',shirt='#2563eb',pants='#334155',hair='#1f2937',s=1,hat}){
 return <g transform={`translate(${x} ${y}) scale(${s})`}>
 <ellipse cx="0" cy="52" rx="20" ry="6" fill="#0003"/>
 <rect x="-13" y="18" width="10" height="32" rx="4" fill={pants}/><rect x="4" y="18" width="10" height="32" rx="4" fill={pants}/>
 <rect x="-16" y="-16" width="32" height="38" rx="9" fill={shirt}/>
 <rect x="-26" y="-12" width="10" height="30" rx="5" fill={shirt} transform="rotate(18 -21 -12)"/>
 <rect x="16" y="-12" width="10" height="30" rx="5" fill={shirt} transform="rotate(-32 21 -12)"/>
 <circle cx="0" cy="-34" r="19" fill={skin}/>
 <path d="M-19 -38 a19 19 0 0 1 38 0 l0 -4 a19 13 0 0 0 -38 0Z" fill={hair}/>
 {hat&&<g><ellipse cx="0" cy="-48" rx="27" ry="8" fill={hat}/><path d="M-16 -48 a16 12 0 0 1 32 0Z" fill={hat}/></g>}
 <circle cx="-7" cy="-33" r="2.6" fill={INK}/><circle cx="7" cy="-33" r="2.6" fill={INK}/>
 <path d="M-6 -24 q6 5 12 0" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round"/></g>;
}
function Tree({x,y,s=1,c='#2f9e44'}){
 return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-5" y="-8" width="10" height="34" rx="4" fill="#8a5a33"/>
 <circle cx="0" cy="-34" r="30" fill={c}/><circle cx="-24" cy="-16" r="21" fill={c} opacity=".85"/><circle cx="24" cy="-16" r="21" fill={c} opacity=".9"/>
 <circle cx="-10" cy="-42" r="4" fill="#ffffff55"/><circle cx="13" cy="-26" r="4" fill="#ffffff44"/></g>;
}
function Defs(){return <defs>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1c2430" floodOpacity="0.25"/></filter>
 <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd"/><stop offset="1" stopColor="#fef3c7"/></linearGradient>
 <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a5f3fc"/><stop offset="1" stopColor="#dcfce7"/></linearGradient>
 <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fda4af"/><stop offset=".55" stopColor="#fdba74"/><stop offset="1" stopColor="#fef3c7"/></linearGradient>
</defs>;}
function Clouds({c='#ffffffcc'}){return <g fill={c}><ellipse cx="110" cy="215" rx="72" ry="24"/><ellipse cx="610" cy="250" rx="84" ry="27"/><ellipse cx="520" cy="190" rx="52" ry="18"/></g>;}

/* ============ 1 BOROBUDUR ============ */
export function Desain1(){ 
 const tiers=[0,1,2,3,4,5];
 return <AbsoluteFill><svg width="720" height="1280" viewBox="0 0 720 1280"><Defs/>
 <rect width="720" height="1280" fill="url(#sky1)"/><circle cx="628" cy="215" r="42" fill="#fde68a"/><Clouds/>
 <polygon points="0,980 720,800 720,1280 0,1280" fill="#86c06c"/>
 <polygon points="0,1040 720,870 720,1280 0,1280" fill="#74ad5d"/>
 {/* stepped terraces */}
 {tiers.map(i=>{const w=600-i*54;return <Box key={i} x={360-w*0.07} y={900-i*60} w={w} d={w*0.72} h={48}
   c1={i%2?'#9aa3ad':'#aab3bc'} c2={i%2?'#6b7280':'#7c858f'} c3={i%2?'#565e68':'#646d77'}/>;})}
 {/* relief panels on front terrace */}
 {[0,1,2,3,4,5].map(i=><g key={'r'+i}><rect x={170+i*66} y={1002-i*3} width="52" height="34" rx="4" fill="#8b95a1" stroke="#5b636d" strokeWidth="2" transform={`skewY(-4)`}/>
 <circle cx={196+i*66} cy={1016-i*3} r="9" fill="none" stroke="#e5e7eb" strokeWidth="3"/></g>)}
 {/* stairs center */}
 {[0,1,2,3,4,5,6,7].map(i=><rect key={'s'+i} x={330-i*3} y={955-i*52} width={60+i*6} height="20" rx="4" fill="#c3cad1" stroke="#7c858f" strokeWidth="1.5"/>)}
 {/* bell stupas lattice */}
 {[[262,602],[458,602],[305,548],[415,548]].map((p,i)=><g key={'st'+i}>
   <path d={`M${p[0]-42} ${p[1]+58} a42 52 0 0 1 84 0Z`} fill="#8b95a1" stroke="#5b636d" strokeWidth="2"/>
   {[-24,-8,8,24].map(dx=><circle key={dx} cx={p[0]+dx} cy={p[1]+34} r="7" fill="#47505a"/>)}
   {[-16,0,16].map(dx=><circle key={'b'+dx} cx={p[0]+dx} cy={p[1]+12} r="6" fill="#47505a"/>)}
   <rect x={p[0]-4} y={p[1]-34} width="8" height="30" fill="#6b7280"/></g>)}
 {/* main stupa */}
 <g><path d="M292 512 a68 82 0 0 1 136 0Z" fill="#9aa3ad" stroke="#5b636d" strokeWidth="2.5"/>
 {[-40,-20,0,20,40].map(dx=><circle key={dx} cx={360+dx} cy={482} r="8" fill="#47505a"/>)}
 <rect x="354" y="388" width="12" height="52" fill="#6b7280"/><circle cx="360" cy="382" r="10" fill="#f59e0b"/></g>
 {/* cutaway inset interlocking stones */}
 <g filter="url(#sh)"><rect x="36" y="185" width="238" height="168" rx="18" fill="#fff"/>
 <text x="56" y="221" fontFamily={F} fontWeight="900" fontSize="19" fill={INK}>KUNCI EKOR BURUNG</text>
 <path d="M56 245 h70 l14 22 -14 22 h-70Z" fill="#aab3bc" stroke="#5b636d" strokeWidth="2.5"/>
 <path d="M140 245 h70 l-14 22 14 22 h-70 l14-22Z" fill="#7c858f" stroke="#5b636d" strokeWidth="2.5" transform="translate(18 0)"/>
 <path d="M56 301 h70 l14 22 -14 22 h-70Z" fill="#8b95a1" stroke="#5b636d" strokeWidth="2.5" transform="translate(0 -6)"/>
 <text x="56" y="343" fontFamily={F} fontWeight="800" fontSize="16" fill="#dc2626">tanpa semen, terkunci</text></g>
 <Tree x={78} y={1010} s={1.15}/><Tree x={650} y={960} s={1.3} c="#27853a"/><Tree x={600} y={1060} s={.9}/>
 <Person x={470} y={1015} shirt="#ea580c" hat="#f59e0b"/>
 <Person x={540} y={1055} s={.92} shirt="#0ea5e9" skin="#c68642"/>
 <Person x={405} y={1075} s={.85} shirt="#16a34a"/>
 <Label x={360} y={222} text="±2 JUTA BATU" color="#16a34a"/>
 <Label x={585} y={430} text="TANPA SEMEN" color="#dc2626"/>
 <Label x={150} y={430} text="TAHUN 800-AN" color="#2563eb"/>
 <Title kicker="SEJARAH DIBEDAH" title="Borobudur Tanpa Semen" sub="candi raksasa, batunya cuma dikunci" color="#d97706"/>
 <Caption parts={[["BATUNYA CUMA",0],["DIKUNCI",1]]}/>
 </svg></AbsoluteFill>;
}

/* ============ 2 RUMAH GADANG ============ */
function Gonjong({x,y,w,h,c='#7c2d12'}){
 return <g><path d={`M${x-w/2} ${y} Q${x-w/4} ${y-h*0.55} ${x-w/2-26} ${y-h} Q${x} ${y-h*0.42} ${x+w/2+26} ${y-h} Q${x+w/4} ${y-h*0.55} ${x+w/2} ${y}Z`} fill={c} stroke="#431407" strokeWidth="2.5"/>
 <path d={`M${x-w/2+18} ${y-6} Q${x} ${y-h*0.38} ${x+w/2-18} ${y-6}`} fill="none" stroke="#f59e0b" strokeWidth="5"/></g>;
}
export function Desain2(){
 return <AbsoluteFill><svg width="720" height="1280" viewBox="0 0 720 1280"><Defs/>
 <rect width="720" height="1280" fill="url(#sky2)"/><Clouds/>
 <polygon points="0,900 720,790 720,1280 0,1280" fill="#7fbf5f"/>
 {/* flood water under house */}
 <polygon points="60,1010 660,900 700,1130 20,1210" fill="#38bdf8" opacity=".75"/>
 {[0,1,2,3,4].map(i=><path key={i} d={`M${90+i*120} ${1045-i*14} q30 -14 60 0`} stroke="#e0f2fe" strokeWidth="6" fill="none" strokeLinecap="round"/>)}
 {/* stilts */}
 {[150,240,330,420,510,580].map((x,i)=><rect key={x} x={x} y={760-(i%2)*8} width="20" height="250" rx="6" fill="#6b4226"/>)}
 <rect x="120" y="880" width="500" height="18" rx="8" fill="#8a5a33" transform="rotate(-3 370 889)"/>
 {/* kolong storage */}
 <Box x={300} y={830} w={120} d={80} h={44} c1="#d6a35c" c2="#b07f3f" c3="#8f652f"/>
 <circle cx="205" cy="945" r="26" fill="#f59e0b"/><circle cx="245" cy="958" r="20" fill="#ea580c"/>
 {/* main body */}
 <Box x={318} y={540} w={470} d={300} h={180} c1="#f5e6c8" c2="#e8d3a8" c3="#d9bd85"/>
 {/* ukiran panels front */}
 {[0,1,2,3,4].map(i=><g key={i}><rect x={150+i*88} y={800-i*6} width="76" height="62" rx="8" fill={['#dc2626','#f59e0b','#111827','#dc2626','#f59e0b'][i]} stroke="#fff7ed" strokeWidth="3"/>
 <path d={`M${162+i*88} ${844-i*6} q26 -34 52 0 q-26 18 -52 0Z`} fill="#fff7ed" opacity=".9"/></g>)}
 {/* windows + door */}
 {[0,1,2].map(i=><g key={'w'+i}><rect x={205+i*135} y={665-i*7} width="72" height="86" rx="10" fill="#78350f"/>
 <rect x={215+i*135} y={675-i*7} width="52" height="66" rx="6" fill="#fde68a"/><line x1={241+i*135} y1={675-i*7} x2={241+i*135} y2={741-i*7} stroke="#78350f" strokeWidth="5"/></g>)}
 {/* gonjong roofs */}
 <Gonjong x={215} y={632} w={200} h={175}/>
 <Gonjong x={510} y={608} w={200} h={175} c="#991b1b"/>
 <Gonjong x={362} y={600} w={260} h={235} c="#7c2d12"/>
 {/* stairs */}
 {[0,1,2,3,4,5].map(i=><rect key={'t'+i} x={585-i*8} y={800+i*34} width={92} height="18" rx="5" fill="#a06a35" stroke="#6b4226" strokeWidth="2"/>)}
 <Tree x={70} y={880} s={1.25}/><Tree x={665} y={850} s={1.1} c="#27853a"/>
 <Person x={150} y={1075} shirt="#dc2626" hat="#111827"/>
 <Person x={640} y={1035} s={.95} shirt="#7c3aed" skin="#c68642"/>
 <Person x={618} y={925} s={.8} shirt="#0891b2"/>
 <Label x={150} y={430} text="ATAP GONJONG" color="#b45309"/>
 <Label x={575} y={700} text="LANTAI NAIK 2 M" color="#0284c7"/>
 <Label x={205} y={985} text="KOLONG = ANTI BANJIR" color="#16a34a" fs={17}/>
 <Title kicker="SEJARAH DIBEDAH" title="Rumah Gadang Melayang" sub="atapnya runcing, lantainya sengaja diangkat" color="#b45309"/>
 <Caption parts={[["KOLONGNYA BUKAN",0],["GUDANG",1]]}/>
 </svg></AbsoluteFill>;
}

/* ============ 3 PINISI ============ */
export function Desain3(){
 return <AbsoluteFill><svg width="720" height="1280" viewBox="0 0 720 1280"><Defs/>
 <rect width="720" height="1280" fill="url(#sky3)"/><circle cx="360" cy="560" r="86" fill="#fde68a" opacity=".9"/><Clouds c="#ffffffb8"/>
 {/* sea */}
 <polygon points="0,830 720,760 720,1280 0,1280" fill="#0e7490"/>
 <polygon points="0,900 720,825 720,1280 0,1280" fill="#155e75"/>
 {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${20+i*105} ${950+(i%3)*70} q34 -18 68 0`} stroke="#a5f3fc" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8"/>)}
 {/* hull cutaway */}
 <path d="M92 800 L628 720 L560 920 Q360 985 170 930Z" fill="#8a5a33" stroke="#5b3a1e" strokeWidth="4"/>
 <path d="M92 800 L628 720 L600 790 L130 862Z" fill="#a06a35"/>
 {[0,1,2].map(i=><path key={i} d={`M${120+i*8} ${845+i*34} L${600-i*18} ${772+i*34}`} stroke="#5b3a1e" strokeWidth="5" opacity=".55"/>)}
 {/* cargo visible */}
 {[0,1,2,3].map(i=><g key={'c'+i}><rect x={215+i*88} y={845-i*10} width="66" height="52" rx="10" fill={['#dc2626','#f59e0b','#16a34a','#7c3aed'][i]} stroke="#fff7ed" strokeWidth="3"/>
 <text x={248+i*88} y={878-i*10} textAnchor="middle" fontFamily={F} fontWeight="900" fontSize="15" fill="#fff">{['CENGKEH','PALA','KOPI','ROTAN'][i]}</text></g>)}
 {/* deck houses */}
 <Box x={455} y={655} w={150} d={95} h={66} c1="#f5e6c8" c2="#e0c491" c3="#c9a86a"/>
 <rect x="470" y="690" width="34" height="40" rx="6" fill="#78350f"/><rect x="525" y="682" width="34" height="40" rx="6" fill="#fde68a"/>
 {/* masts + tanja sails */}
 {[250,420].map((x,i)=><g key={x}><line x1={x} y1={790-i*14} x2={x+18} y2={300-i*36} stroke="#5b3a1e" strokeWidth="11" strokeLinecap="round"/>
 <path d={`M${x+16} ${318-i*36} L${x+205} ${455-i*30} L${x+30} ${640-i*24}Z`} fill={i?'#fff7ed':'#ffedd5'} stroke="#d97706" strokeWidth="4"/>
 <path d={`M${x+24} ${400-i*34} L${x+140} ${500-i*28} M${x+27} ${500-i*30} L${x+95} ${565-i*26}`} stroke="#fdba74" strokeWidth="6"/>
 <circle cx={x+18} cy={300-i*36} r="11" fill="#dc2626"/></g>)}
 <line x1="268" y1="300" x2="610" y2="705" stroke="#334155" strokeWidth="3.5"/>
 <line x1="438" y1="264" x2="120" y2="785" stroke="#334155" strokeWidth="3.5"/>
 {/* flag */}
 <path d="M456 264 h74 l-16 20 16 20 h-74Z" fill="#dc2626"/><rect x="456" y="284" width="58" height="20" fill="#fff"/>
 <Person x={190} y={760} shirt="#dc2626" hat="#f59e0b"/>
 <Person x={355} y={735} s={.92} shirt="#0ea5e9" skin="#c68642"/>
 <Person x={585} y={700} s={.85} shirt="#16a34a"/>
 {/* wake */}
 <path d="M120 945 q120 55 300 30 q170 -22 250 -70" stroke="#e0f2fe" strokeWidth="13" fill="none" strokeLinecap="round" opacity=".75"/>
 <Label x={180} y={330} text="LAYAR TANJA" color="#d97706"/>
 <Label x={560} y={470} text="7 LAYAR" color="#7c3aed"/>
 <Label x={360} y={1015} text="MUATAN REMPAH" color="#16a34a"/>
 <Title kicker="SEJARAH DIBEDAH" title="Pinisi Layar Miring" sub="kapal kayu yang menyeberangi samudra" color="#c2410c"/>
 <Caption parts={[["LAYARNYA MIRING,",0],["NGEBUT",1]]}/>
 </svg></AbsoluteFill>;
}
