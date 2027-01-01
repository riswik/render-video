import React from "react";
import {AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame} from "remotion";
import {ThreeScene} from "./Scene.jsx";
import {Char, Caption, Y} from "./Design.jsx";
export const FPS=30, DUR=72;
const clamp={extrapolateLeft:"clamp",extrapolateRight:"clamp"};
const CAPS=[
 [1.0,8.4,[{t:"MALAM TERAKHIR "},{t:"2026,",k:1},{t:" MOTOR PINK DIKA KELUAR BENGKEL."}]],
 [8.4,12.4,[{t:"GAS "},{t:"TIPIS",k:1},{t:" SAJA, YANG PENTING PULANG SELAMAT."}]],
 [12.4,17.5,[{t:"HELM ORANYE DIPAKAI, MESIN DINYALAKAN. "},{t:"BROOM!",k:1}]],
 [17.5,22.3,[{t:"LAMPU KOTA MENYALA, JALAN BASAH "},{t:"MEMANTULKAN CAHAYA.",k:1}]],
 [22.3,26.6,[{t:"SINTA DATANG, TEMAN-TEMAN "},{t:"MENYUSUL.",k:1}]],
 [26.6,33.3,[{t:"ROMBONGAN "},{t:"GAS PELAN,",k:1},{t:" TIDAK ADA YANG BALAPAN."}]],
 [33.3,37.7,[{t:"JALANAN KOSONG, DIKA "},{t:"HAMPIR NGEGAS.",k:1}]],
 [37.7,43.3,[{t:"“PELAN, DIKA! DI RUMAH ADA YANG "},{t:"MENUNGGU.”",k:1}]],
 [43.3,45.3,[{t:"DIKA TERSENYUM, LALU "},{t:"MELEPAS GAS.",k:1}]],
 [45.3,52.2,[{t:"BERHENTI MINUM HANGAT, BERCANDA, "},{t:"LANJUT LAGI.",k:1}]],
 [52.2,55.9,[{t:"KEMBANG API PERTAMA "},{t:"MELEDAK DI LANGIT.",k:1}]],
 [55.9,59.7,[{t:"SEMUA MENOLEH, TERTAWA, "},{t:"MENGANGKAT TANGAN.",k:1}]],
 [59.7,63.4,[{t:"TAHUN INI KITA TIDAK PERLU JADI "},{t:"YANG TERCEPAT.",k:1}]],
 [63.4,69.2,[{t:"YANG PENTING "},{t:"SAMPAI RUMAH SELAMAT,",k:1},{t:" TAHUN DEPAN JALAN BARENG LAGI."}]],
];
function Sfx({x,y,text,t,from,color="#ffd21f",size=66}){
 const p=(t-from)/0.35; if(p<0||p>4.5)return null;
 const s=interpolate(Math.min(p,1),[0,0.6,1],[0.3,1.25,1],{...clamp,easing:Easing.out(Easing.cubic)});
 const o=p>3.6?Math.max(0,1-(p-3.6)/0.9):1;
 return <div style={{position:"absolute",left:x,top:y,transform:`translate(-50%,-50%) scale(${s}) rotate(-6deg)`,fontFamily:"Arial",fontWeight:900,fontSize:size,color,opacity:o,whiteSpace:"nowrap",textShadow:"4px 4px 0 #000,-4px 4px 0 #000,4px -4px 0 #000,-4px -4px 0 #000"}}>{text}</div>;
}
export function MotorVideo(){
 const frame=useCurrentFrame(); const t=frame/FPS;
 const variant=t<17.5?1:t<52.2?2:3;
 const bob=Math.sin(t*7)*7, bob2=Math.sin(t*7+1.4)*7;
 const lean=Math.sin(t*0.9)*10;
 const cap=CAPS.find(c=>t>=c[0]&&t<c[1]);
 const end=interpolate(t,[69.2,70.0],[0,1],clamp);
 return (
  <AbsoluteFill style={{background:"#060b1e",overflow:"hidden"}}>
   <ThreeScene variant={variant} frame={frame}/>
   <svg viewBox="0 0 720 1280" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
    {variant===1&&(<>
      <Char x={205+lean*0.4} y={585+bob*0.4} s={1.18} helmet="#ff7a1a" jacket="#d92b2b" expr={t>12.4?"laugh":"smile"} label="Dika"/>
      <Char x={535} y={600+bob2*0.3} s={1.05} cap jacket="#171a21" expr="smile" label="Bang Rian"/>
    </>)}
    {variant===2&&(<>
      <Char x={215+lean} y={630+bob} s={1.22} helmet="#ff7a1a" jacket="#d92b2b" expr={t>33.3&&t<43.3?"wow":"laugh"} label="Dika"/>
      <Char x={520-lean*0.7} y={600+bob2} s={0.92} helmet="#ffe600" jacket="#2471d3" expr="laugh" label="Sinta"/>
    </>)}
    {variant===3&&(<>
      <Char x={150} y={700+bob} s={0.82} helmet="#ff7a1a" jacket="#d92b2b" expr="laugh" label="Dika"/>
      <Char x={330} y={690+bob2} s={0.86} hair="#5a3421" jacket="#ff5fa2" expr="laugh" label="Sinta"/>
      <Char x={505} y={700+bob} s={0.82} cap jacket="#171a21" expr="smile" label="Bang Rian"/>
      <text x="360" y="215" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="54" fill="#fff" stroke="#000" strokeWidth="2">MALAM TERAKHIR</text>
      <text x="360" y="330" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="128" fill="#ffd23e" stroke="#7a4b00" strokeWidth="3">2026</text>
    </>)}
   </svg>
   <Sfx x={360} y={330} text="BROOM!" t={t} from={16.8}/>
   <Sfx x={360} y={300} text="GAS PELAN!" t={t} from={26.6} color="#7fd4ff"/>
   <Sfx x={360} y={300} text="PELAN!" t={t} from={37.7} color="#ff5fa2"/>
   <Sfx x={360} y={480} text="DUAR!" t={t} from={52.6}/>
   {cap&&<Caption>{cap[2].map((p,i)=>p.k?<Y key={i}>{p.t}</Y>:<span key={i}>{p.t}</span>)}</Caption>}
   {end>0&&<div style={{position:"absolute",inset:0,background:`rgba(4,6,18,${end*0.88})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",opacity:end}}>
     <div style={{fontFamily:"Arial",fontWeight:900,fontSize:64,color:"#ffd23e",textAlign:"center",lineHeight:1.25}}>PULANG SELAMAT,<br/>JALAN BARENG LAGI</div>
     <div style={{fontFamily:"Arial",fontWeight:700,fontSize:34,color:"#fff",marginTop:24}}>Selamat Tahun Baru 2027</div>
   </div>}
   <Audio src={staticFile("audio.mp3")}/>
  </AbsoluteFill>
 );
}
