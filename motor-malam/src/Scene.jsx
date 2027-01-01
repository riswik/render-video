import React, {useEffect, useRef} from "react";
import * as THREE from "three";
import {EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode} from "postprocessing";

let _seed=1234567;const rng=()=>((_seed=(_seed*16807)%2147483647)/2147483647);const resetRng=()=>{_seed=1234567;};
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const buildingTex=(base,lit)=>canvasTex(256,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let y=12;y<h-16;y+=26)for(let x=12;x<w-16;x+=30){const on=rng()>0.38;g.fillStyle=on?lit:"#141c2c";g.globalAlpha=on?0.55+rng()*0.45:1;g.fillRect(x,y,17,14);}g.globalAlpha=1;});
const asphaltTex=()=>canvasTex(256,256,(g,w,h)=>{g.fillStyle="#1a1d24";g.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){g.fillStyle=rng()>0.5?"#232833":"#12151c";g.fillRect(rng()*w,rng()*h,2,2);}});
const floorTex=()=>canvasTex(256,256,(g,w,h)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?"#2b2f36":"#3a3f47";g.fillRect(x*32,y*32,32,32);}for(let i=0;i<900;i++){g.fillStyle="rgba(255,255,255,.06)";g.fillRect(rng()*w,rng()*h,2,2);}});
const bannerTex=(title,sub,bg)=>canvasTex(1024,256,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle="#d8ff3e";g.fillRect(0,h-42,w,42);
  g.font="900 104px Arial";g.textAlign="center";g.fillStyle="#fff";g.strokeStyle="#000";g.lineWidth=10;g.strokeText(title,w/2,118);g.fillText(title,w/2,118);
  g.font="700 44px Arial";g.fillStyle="#ffe600";g.fillText(sub,w/2,190);});

function box(w,h,d,color,x=0,y=0,z=0,rough=0.55,metal=0.15){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}));
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
function cyl(rt,rb,h,color,x=0,y=0,z=0,seg=20){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),new THREE.MeshStandardMaterial({color,roughness:0.4,metalness:0.35}));
  m.position.set(x,y,z);m.castShadow=true;return m;}

// Matic scooter from extruded side profile, facing +X
function scooter(color=0xd63384,scale=1){
  const g=new THREE.Group();
  const bodyMat=new THREE.MeshStandardMaterial({color,roughness:0.28,metalness:0.35});
  const dark=new THREE.MeshStandardMaterial({color:0x15171c,roughness:0.6,metalness:0.2});
  // main body profile
  const s=new THREE.Shape();
  s.moveTo(-1.48,0.92);s.lineTo(-1.12,1.16);s.lineTo(-0.08,1.1);s.lineTo(0.34,0.66);
  s.lineTo(0.68,0.6);s.lineTo(1.02,1.68);s.lineTo(1.3,1.56);s.lineTo(1.38,0.78);
  s.lineTo(0.72,0.34);s.lineTo(-0.72,0.34);s.lineTo(-1.38,0.54);s.lineTo(-1.48,0.92);
  for(const hx of [-1.02,1.02]){const hole=new THREE.Path();hole.absarc(hx,0.36,0.44,0,Math.PI*2,true);s.holes.push(hole);}
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:0.42,bevelEnabled:true,bevelThickness:0.09,bevelSize:0.09,bevelSegments:3,curveSegments:14}),bodyMat);
  body.position.z=-0.21;body.castShadow=true;g.add(body);
  // seat
  const seat=box(1.15,0.16,0.46,0x111318,-0.55,1.18,0,0.8,0);seat.rotation.z=0.04;g.add(seat);
  // floorboard + side stripe
  g.add(box(0.85,0.07,0.5,0x22252c,0.18,0.42,0));
  const stripe=box(1.5,0.09,0.56,0xffffff,-0.35,0.78,0,0.35,0.2);stripe.rotation.z=-0.05;g.add(stripe);
  // wheels
  for(const wx of [-1.02,1.02]){
    const tire=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.13,14,28),dark);tire.position.set(wx,0.36,0);tire.castShadow=true;g.add(tire);
    const hub=cyl(0.17,0.17,0.16,0xb9c2cc,wx,0.36,0);hub.rotation.x=Math.PI/2;g.add(hub);
    for(let i=0;i<5;i++){const sp=box(0.05,0.56,0.06,0x8f9aa6,wx,0.36,0.02);sp.rotation.z=i*Math.PI/5;g.add(sp);}
  }
  // front fork + handlebar + mirrors
  const fork=cyl(0.045,0.045,1.15,0xc7ced6,1.0,0.95,0);fork.rotation.z=0.28;g.add(fork);
  const bar=cyl(0.04,0.04,0.72,0x22252c,0.86,1.78,0);bar.rotation.x=Math.PI/2;g.add(bar);
  for(const mz of [-0.42,0.42]){const st=cyl(0.025,0.025,0.34,0x22252c,0.84,1.95,mz*0.8);st.rotation.x=mz>0?0.5:-0.5;g.add(st);
    const mir=box(0.07,0.2,0.3,0x111318,0.84,2.12,mz);g.add(mir);}
  // headlight + tail light emissive
  const hl=new THREE.Mesh(new THREE.SphereGeometry(0.15,18,14),new THREE.MeshStandardMaterial({color:0xfff6cf,emissive:0xffedb0,emissiveIntensity:3.2}));
  hl.position.set(1.22,1.45,0);hl.scale.set(0.7,1,1.5);g.add(hl);
  const tl=box(0.08,0.13,0.34,0xff2233,-1.46,0.98,0);tl.material.emissive=new THREE.Color(0xff1122);tl.material.emissiveIntensity=2.4;g.add(tl);
  // exhaust
  const ex=cyl(0.09,0.11,0.85,0xd7dde5,-0.95,0.42,0.3);ex.rotation.z=Math.PI/2-0.1;g.add(ex);
  g.scale.setScalar(scale);return g;
}
function glowSprite(color,size,opacity=0.55){
  const t=canvasTex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(0.35,"rgba(255,255,255,.45)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,128,128);});
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color,transparent:true,opacity,depthWrite:false}));sp.scale.set(size,size,1);return sp;}
function buildings(scene,{count=16,zBase=-16,spread=34,hMin=5,hMax=15}={}){
  const texes=[buildingTex("#101827","#ffd98a"),buildingTex("#0d1420","#cfe6ff"),buildingTex("#161226","#ffb36b")];
  for(let i=0;i<count;i++){const h=hMin+rng()*(hMax-hMin),w=2.4+rng()*2.6;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,2.4),new THREE.MeshStandardMaterial({map:texes[i%3],emissive:0xffffff,emissiveMap:texes[i%3],emissiveIntensity:0.85,roughness:0.9}));
    m.position.set(-spread/2+i*(spread/(count-1))+(rng()-0.5)*1.4,h/2-0.4,zBase-rng()*7);scene.add(m);}
}
function road(scene,width=15,length=46){
  const t=asphaltTex();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,10);
  const r=new THREE.Mesh(new THREE.PlaneGeometry(width,length),new THREE.MeshStandardMaterial({map:t,roughness:0.32,metalness:0.25}));
  r.rotation.x=-Math.PI/2;r.position.set(0,0,-length/2+8);r.receiveShadow=true;scene.add(r);
  for(let i=0;i<11;i++){const dash=new THREE.Mesh(new THREE.PlaneGeometry(0.16,1.5),new THREE.MeshBasicMaterial({color:0xf5f7fa}));
    dash.rotation.x=-Math.PI/2;dash.position.set(0,0.015,6-i*3.4);scene.add(reg(dash,"dash"));}
  for(const sx of [-width/2+0.35,width/2-0.35]){const line=new THREE.Mesh(new THREE.PlaneGeometry(0.13,length),new THREE.MeshBasicMaterial({color:0xffd23e}));
    line.rotation.x=-Math.PI/2;line.position.set(sx,0.015,-length/2+8);scene.add(line);}
  // wet reflection streaks
  for(let i=0;i<26;i++){const c=[0xffb36b,0x7fd4ff,0xff5fa2,0xfff2b0][i%4];
    const st=new THREE.Mesh(new THREE.PlaneGeometry(0.14+rng()*0.22,1.2+rng()*2.6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.28+rng()*0.3,depthWrite:false}));
    st.rotation.x=-Math.PI/2;st.position.set((rng()-0.5)*(width-2),0.02,5-rng()*34);scene.add(reg(st,"dash"));}
}
function streetLights(scene){
  for(let i=0;i<6;i++)for(const sx of [-6.4,6.4]){const z=4-i*6.5;
    scene.add(cyl(0.05,0.07,4.6,0x2a2f38,sx,2.3,z));
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.14,14,10),new THREE.MeshStandardMaterial({color:0xfff1c4,emissive:0xffc46b,emissiveIntensity:4}));
    bulb.position.set(sx*0.92,4.65,z);scene.add(bulb);
    const gl=glowSprite(0xffc46b,2.6,0.5);gl.position.copy(bulb.position);scene.add(reg(gl,"dash"));scene.add(reg(bulb,"dash"));}
}
function fireworks(scene,cx,cy,cz,color,n=90,r=2.2){
  const pts=[];for(let i=0;i<n;i++){const a=rng()*Math.PI*2,e=(rng()-0.5)*Math.PI,rr=r*(0.45+rng()*0.55);
    pts.push(cx+Math.cos(a)*Math.cos(e)*rr,cy+Math.sin(e)*rr,cz+Math.sin(a)*Math.cos(e)*rr*0.4);}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
  scene.add(reg(new THREE.Points(geo,new THREE.PointsMaterial({color,size:0.17,transparent:true,opacity:0.95})),"fw",cx));
  const gl=glowSprite(color,r*2.4,0.35);gl.position.set(cx,cy,cz);scene.add(reg(gl,"fw",cx));
}
function sky(scene,top="#060b1e",mid="#14224a",bot="#3a2b52"){
  const t=canvasTex(16,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(0.55,mid);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,w,h);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(90,46),new THREE.MeshBasicMaterial({map:t,fog:false}));m.position.set(0,13,-34);scene.add(m);
  const pts=[];for(let i=0;i<260;i++)pts.push((rng()-0.5)*70,5+rng()*22,-30-rng()*3);
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
  scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xdfeaff,size:0.07,transparent:true,opacity:0.8,fog:false})));
}

function shopScene(scene){
  scene.background=new THREE.Color(0x0b0e14);scene.fog=new THREE.FogExp2(0x0b0e14,0.012);
  const ft=floorTex();ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(5,5);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({map:ft,roughness:0.25,metalness:0.3}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const wall=box(20,9,0.3,0x1c212b,0,4.5,-6.5,0.9,0);scene.add(wall);
  // banner
  const ban=new THREE.Mesh(new THREE.PlaneGeometry(9.5,2.35),new THREE.MeshStandardMaterial({map:bannerTex("BENGKEL RIAN","GAS TIPIS, PULANG SELAMAT","#101c14"),emissive:0xffffff,emissiveMap:bannerTex("BENGKEL RIAN","GAS TIPIS, PULANG SELAMAT","#101c14"),emissiveIntensity:0.55}));
  ban.position.set(0,6.4,-6.3);scene.add(ban);
  for(const [px,pt,pc] of [[-2.6,"PARTS","#7a1020"],[0,"OLI","#0d3a6e"],[2.6,"BAN","#14532d"]]){
    const poster=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.7),new THREE.MeshStandardMaterial({map:bannerTex(pt,"READY","#"+pc.slice(1)),emissive:0xffffff,emissiveMap:bannerTex(pt,"READY","#"+pc.slice(1)),emissiveIntensity:0.35}));
    poster.position.set(px,3.6,-6.32);scene.add(poster);}
  // shelves with colorful parts boxes + helmets
  const cols=[0xff4757,0x2ed573,0x1e90ff,0xffa502,0xeccc68,0xff6b81,0x7bed9f,0x70a1ff];
  for(const sx of [-4.9,4.9])for(let lvl=0;lvl<4;lvl++){scene.add(box(4.6,0.12,0.8,0x39414f,sx,1.1+lvl*1.05,-5.9));
    for(let i=0;i<7;i++){if(rng()>0.82){const helm=new THREE.Mesh(new THREE.SphereGeometry(0.3,18,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:cols[(i+lvl)%8],roughness:0.3,metalness:0.2}));
      helm.position.set(sx-1.8+i*0.6,1.18+lvl*1.05,-5.9);scene.add(helm);}
      else scene.add(box(0.48,0.62,0.55,cols[(i+lvl*3)%8],sx-1.8+i*0.6,1.48+lvl*1.05,-5.9,0.6,0.05));}}
  // hexagon ceiling lights
  const hexMat=new THREE.MeshBasicMaterial({color:0xf4fbff});
  for(let r=0;r<3;r++)for(let i=0;i<5;i++){const cx=-5+i*2.5+(r%2)*1.25,cz=-4.5+r*2.6;
    const pts=[];for(let k=0;k<=6;k++){const a=k/6*Math.PI*2;pts.push(new THREE.Vector3(cx+Math.cos(a)*1.0,7.6,cz+Math.sin(a)*1.0));}
    const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),42,0.045,6,true),hexMat);scene.add(tube);
    const gl=glowSprite(0xbfe9ff,3.2,0.28);gl.position.set(cx,7.4,cz);scene.add(gl);}
  // tool cabinet + tires
  scene.add(box(1.5,2.1,0.8,0xc0392b,-7.6,1.05,-3.5));
  for(let i=0;i<4;i++){const tire=new THREE.Mesh(new THREE.TorusGeometry(0.52,0.2,12,24),new THREE.MeshStandardMaterial({color:0x14161a,roughness:0.85}));
    tire.position.set(7.7,0.55+i*0.42,-3.6);tire.rotation.x=Math.PI/2;scene.add(tire);}
  const bike=scooter(0xd63384,1.55);bike.position.set(-0.4,0,-1.4);bike.rotation.y=2.35;scene.add(reg(bike,"hero"));
  const bike2=scooter(0x2471d3,1.15);bike2.position.set(4.6,0,-4.2);bike2.rotation.y=-0.35;scene.add(bike2);
}
function nightRideScene(scene){
  sky(scene);scene.fog=new THREE.FogExp2(0x101a36,0.016);
  buildings(scene,{count:18,zBase:-24,spread:46,hMin:7,hMax:19});
  // side buildings closer
  const tex=buildingTex("#0e1626","#ffd98a");
  for(const sx of [-15,15])for(let i=0;i<4;i++){const h=8+rng()*7;
    const m=new THREE.Mesh(new THREE.BoxGeometry(4.5,h,5),new THREE.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.8,roughness:0.9}));
    m.position.set(sx,h/2-0.4,-5-i*9);scene.add(m);}
  road(scene,14,52);streetLights(scene);
  const hero=scooter(0xd63384,1.25);hero.position.set(-2.1,0,-0.6);hero.rotation.y=Math.PI+0.85;scene.add(reg(hero,"hero"));
  const pals=[[2.4,-3.5,0x2ed573,1.15],[3.6,-7.5,0x2471d3,0.95],[-3.4,-6.5,0xffa502,1.0],[0.6,-11,0x9b59d0,0.8],[-2.2,-14,0x17b8a6,0.68],[2.8,-16,0xe74c3c,0.6]];
  for(const [x,z,c,s] of pals){const b=scooter(c,s);b.position.set(x,0,z);b.rotation.y=Math.PI+(rng()-0.5)*0.3;scene.add(reg(b,"pal",x));
    const gl=glowSprite(0xfff0b8,1.6*s,0.65);gl.position.set(x-1.5*s,1.45*s,z+0.4);scene.add(gl);}
  fireworks(scene,-6,12.5,-19,0xffd23e,140,2.8);fireworks(scene,6.5,14,-20,0xff5fa2,120,2.4);
}
function fireworksScene(scene){
  sky(scene,"#05091c","#1a2450","#5a2d4d");scene.fog=new THREE.FogExp2(0x141c3d,0.014);
  buildings(scene,{count:20,zBase:-25,spread:48,hMin:8,hMax:20});
  road(scene,16,40);streetLights(scene);
  // sidewalk tactile paving foreground
  const walk=box(16,0.14,4.5,0x8d929c,0,0.07,4.6,0.85,0);scene.add(walk);
  for(let i=0;i<16;i++)scene.add(box(0.55,0.05,3.6,0xf2c618,-7.5+i,0.16,4.6,0.7,0));
  const cols=[0xd63384,0x2471d3,0x2ed573,0xffa502,0x9b59d0,0x17b8a6,0xe74c3c];
  for(let i=0;i<7;i++){const b=scooter(cols[i],0.92);b.position.set(-6.6+i*2.2,0,0.4-(i%2)*0.7);b.rotation.y=Math.PI+(i-3)*0.09;scene.add(reg(b,"pal",i));}
  fireworks(scene,-6,13,-19,0xffd23e,170,3.2);fireworks(scene,5.5,15,-20,0x7fd4ff,140,2.8);fireworks(scene,0,10.5,-18,0xff5fa2,120,2.2);
}

let ANIMS=[];
const reg=(obj,kind,ph=0)=>{ANIMS.push({obj,kind,ph,y:obj.position.y,x:obj.position.x,z:obj.position.z});return obj;};
export function ThreeScene({variant,frame=0}){
  const ref=useRef(null);
  useEffect(()=>{
    const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(720,1280);renderer.setPixelRatio(1);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.toneMapping=THREE.NoToneMapping;
    ref.current.appendChild(renderer.domElement);
    ANIMS=[];resetRng();const scene=new THREE.Scene();const t=frame/30;
    const camera=new THREE.PerspectiveCamera(46,720/1280,0.1,120);
    if(variant===1){camera.position.set(0,3.4,11.5);camera.lookAt(0,2.6,-2);shopScene(scene);}
    else if(variant===2){camera.position.set(0,3.8,12.5);camera.lookAt(0,2.4,-8);nightRideScene(scene);}
    else{camera.position.set(0,4.0,13.5);camera.lookAt(0,3.2,-8);fireworksScene(scene);}
    scene.add(new THREE.AmbientLight(0x9fc0ff,1.25));
    const key=new THREE.DirectionalLight(0xffe2b0,2.2);key.position.set(6,12,7);key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);key.shadow.bias=-0.0004;key.shadow.normalBias=0.03;
    key.shadow.camera.left=-14;key.shadow.camera.right=14;key.shadow.camera.top=14;key.shadow.camera.bottom=-14;
    scene.add(key);
    const fill=new THREE.PointLight(0xff9ecb,60,40);fill.position.set(-6,5,6);scene.add(fill);
    const composer=new EffectComposer(renderer,{frameBufferType:THREE.HalfFloatType});
    composer.addPass(new RenderPass(scene,camera));
    composer.addPass(new EffectPass(camera,
      new BloomEffect({intensity:0.85,luminanceThreshold:0.55,luminanceSmoothing:0.25}),
      new VignetteEffect({offset:0.28,darkness:0.62}),
      new ToneMappingEffect({mode:ToneMappingMode.ACES_FILMIC})));
    for(const a of ANIMS){
      if(a.kind==="dash"){const span=40;a.obj.position.z=a.z+((t*7)%3.4);}
      if(a.kind==="hero"){a.obj.position.y=a.y+Math.abs(Math.sin(t*9))*0.05;a.obj.rotation.z=Math.sin(t*1.7)*0.035;}
      if(a.kind==="pal"){a.obj.position.y=a.y+Math.abs(Math.sin(t*8+a.ph))*0.045;a.obj.position.x=a.x+Math.sin(t*0.9+a.ph)*0.14;}
      if(a.kind==="fw"){const cyc=((t*0.55+a.ph*0.13)%1+1)%1;const sc=0.55+cyc*0.85;a.obj.scale.set(sc,sc,1);if(a.obj.material)a.obj.material.opacity=Math.max(0.12,1-cyc*0.85);}
    }
    if(variant===2){camera.position.x=Math.sin(t*0.35)*1.5;camera.position.y=3.8+Math.sin(t*0.5)*0.35;camera.lookAt(0,2.4,-8);}
    if(variant===3){camera.position.x=Math.sin(t*0.28)*1.1;camera.lookAt(0,3.4,-8);}
    if(variant===1){camera.position.x=Math.sin(t*0.3)*0.7;camera.position.z=11.5-Math.min(1.6,t*0.12);camera.lookAt(0,2.6,-2);}
    composer.render();
    return ()=>{composer.dispose();renderer.dispose();ref.current?.removeChild(renderer.domElement);};
  },[variant,frame]);
  return <div ref={ref} style={{position:"absolute",inset:0}}/>;
}
