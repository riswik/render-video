import React from "react";
import {ThreeScene} from "./Scene.jsx";

// Karakter stick kepala bulat besar gaya referensi, tokoh orisinal: Dika (helm oranye),
// Bang Rian (topi hitam), Sinta (rambut cokelat), kawan-kawan helm warna.
export function Char({x,y,s=1,helmet=null,hair="#2b1c14",jacket="#d92b2b",skin="#ffd9ae",expr="smile",label=null,flip=false,cap=false}){
  const mouth=expr==="laugh"?"M -22 34 Q 0 58 22 34 Q 0 44 -22 34 Z":expr==="wow"?"M -10 40 a 10 12 0 1 0 20 0 a 10 12 0 1 0 -20 0":expr==="flat"?"M -16 42 L 16 42":"M -20 34 Q 0 52 20 34";
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip?-1:1)*s} ${s})`}>
      {/* kaki stick */}
      <path d="M -8 150 L -14 330 M 10 150 L 18 330" stroke="#14161c" strokeWidth="13" strokeLinecap="round"/>
      <ellipse cx="-18" cy="334" rx="20" ry="8" fill="#14161c"/><ellipse cx="24" cy="334" rx="20" ry="8" fill="#14161c"/>
      {/* badan jaket */}
      <path d="M -42 62 Q 0 48 42 62 L 36 158 Q 0 170 -36 158 Z" fill={jacket} stroke="#14161c" strokeWidth="7"/>
      <path d="M 0 56 L 0 162" stroke="#14161c" strokeWidth="5"/>
      <rect x="-30" y="96" width="60" height="13" fill="#ffffff" opacity="0.85"/>
      {/* lengan stick */}
      <path d="M -40 76 Q -78 110 -70 152 M 40 76 Q 76 104 84 66" stroke="#14161c" strokeWidth="12" fill="none" strokeLinecap="round"/>
      <circle cx="-70" cy="156" r="13" fill={skin} stroke="#14161c" strokeWidth="5"/>
      <circle cx="86" cy="62" r="13" fill={skin} stroke="#14161c" strokeWidth="5"/>
      {/* kepala bulat besar */}
      <circle cx="0" cy="0" r="72" fill={skin} stroke="#14161c" strokeWidth="8"/>
      <circle cx="-46" cy="30" r="13" fill="#ffb3a0" opacity="0.8"/><circle cx="46" cy="30" r="13" fill="#ffb3a0" opacity="0.8"/>
      {helmet?(
        <g>
          <path d="M -74 -14 A 74 74 0 0 1 74 -14 Z" fill={helmet} stroke="#14161c" strokeWidth="7"/>
          <path d="M -58 -38 Q 0 -60 58 -38" stroke="#ffffff" strokeWidth="10" fill="none" opacity="0.8"/>
          <path d="M -58 58 Q 0 84 58 58" stroke="#14161c" strokeWidth="8" fill="none"/>
        </g>
      ):cap?(
        <g><path d="M -72 -14 A 72 72 0 0 1 72 -14 Z" fill="#171a21" stroke="#14161c" strokeWidth="7"/>
        <ellipse cx="58" cy="-16" rx="42" ry="11" fill="#171a21" stroke="#14161c" strokeWidth="6"/></g>
      ):(
        <path d="M -70 -22 Q -66 -78 0 -76 Q 68 -78 70 -20 Q 46 -52 18 -44 Q -8 -60 -34 -42 Q -58 -52 -70 -22 Z" fill={hair} stroke="#14161c" strokeWidth="6"/>
      )}
      <circle cx="-26" cy="12" r="7" fill="#14161c"/><circle cx="26" cy="12" r="7" fill="#14161c"/>
      <path d={mouth} fill={expr==="laugh"||expr==="wow"?"#7a2d20":"none"} stroke="#14161c" strokeWidth="6" strokeLinecap="round"/>
      {label&&(
        <g transform="translate(0 238)">
          <rect x={-Math.max(52,label.length*10)} y="-19" width={Math.max(104,label.length*20)} height="36" rx="8" fill="#ffe600" stroke="#14161c" strokeWidth="4"/>
          <text x="0" y="6" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="24" fill="#14161c">{label}</text>
        </g>
      )}
    </g>
  );
}
export function Caption({children}){
  return (
    <div style={{position:"absolute",left:36,right:36,bottom:64,textAlign:"center",
      fontFamily:"Arial, sans-serif",fontWeight:900,fontSize:52,lineHeight:1.16,color:"#fff",
      textShadow:"-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 6px 14px rgba(0,0,0,.7)"}}>
      {children}
    </div>
  );
}
export const Y=({children})=><span style={{color:"#ffe600"}}>{children}</span>;

export function DesignStill({variant}){
  return (
    <div style={{position:"absolute",inset:0,background:"#060b1e",overflow:"hidden"}}>
      <ThreeScene variant={variant}/>
      <svg viewBox="0 0 720 1280" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
        {variant===1&&(<>
          <Char x={205} y={585} s={1.18} helmet="#ff7a1a" jacket="#d92b2b" expr="laugh" label="Dika"/>
          <Char x={535} y={600} s={1.05} cap jacket="#171a21" expr="smile" label="Bang Rian"/>
        </>)}
        {variant===2&&(<>
          <Char x={215} y={630} s={1.22} helmet="#ff7a1a" jacket="#d92b2b" expr="wow" label="Dika"/>
          <Char x={520} y={600} s={0.92} helmet="#ffe600" jacket="#2471d3" expr="laugh" label="Sinta"/>
        </>)}
        {variant===3&&(<>
          <Char x={150} y={700} s={0.82} helmet="#ff7a1a" jacket="#d92b2b" expr="laugh" label="Dika"/>
          <Char x={330} y={690} s={0.86} hair="#5a3421" jacket="#ff5fa2" expr="laugh" label="Sinta"/>
          <Char x={505} y={700} s={0.82} cap jacket="#171a21" expr="smile" label="Bang Rian"/>
          <text x="360" y="215" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="54" fill="#ffffff" stroke="#000" strokeWidth="2">MALAM TERAKHIR</text>
          <text x="360" y="330" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="128" fill="#ffd23e" stroke="#7a4b00" strokeWidth="3">2026</text>
        </>)}
      </svg>
      {variant===1&&<Caption>Motor baru Dika <Y>keluar bengkel</Y> malam ini.</Caption>}
      {variant===2&&<Caption>Rombongan <Y>gas pelan</Y>, yang penting sampai.</Caption>}
      {variant===3&&<Caption>Yang menang bukan tercepat, <Y>tapi yang pulang bareng.</Y></Caption>}
    </div>
  );
}
