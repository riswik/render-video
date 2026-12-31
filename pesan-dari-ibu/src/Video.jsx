import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {createScene} from './scene';
import words from './words.json';

export const FPS = 30;
export const DURATION_S = 63;
const NARR_OFFSET = 0.6;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const seg = (t, a, b, from = 0, to = 1) => interpolate(t, [a, b], [from, to], clamp);

const Captions = ({t}) => {
  const nt = t - NARR_OFFSET;
  const idx = words.findIndex((w) => nt >= w.s && nt < w.e + 0.14);
  if (idx < 0 || t > 59.5) return null;
  const start = Math.floor(idx / 3) * 3;
  const chunk = words.slice(start, start + 3);
  return (
    <div style={{position: 'absolute', left: 26, right: 26, bottom: 64, textAlign: 'center', zIndex: 40,
      fontFamily: 'system-ui, sans-serif', fontWeight: 800, fontSize: 35, lineHeight: 1.25,
      textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.9)'}}>
      {chunk.map((w, i) => (
        <span key={i} style={{color: start + i === idx ? '#ffcf87' : '#ffffff', marginRight: 12}}>{w.w}</span>
      ))}
    </div>
  );
};

// silhouette avatar ibu (orisinal, SVG)
const IbuAvatar = ({size = 64}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <radialGradient id="ibg" cx="50%" cy="38%" r="75%">
        <stop offset="0%" stopColor="#e8c491" /><stop offset="100%" stopColor="#8a6238" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#ibg)" />
    <circle cx="50" cy="40" r="17" fill="#3a281a" />
    <path d="M33 40 a17 17 0 0 1 34 0 l3 22 -40 0 z" fill="#2c1e12" />
    <ellipse cx="50" cy="88" rx="27" ry="24" fill="#3a281a" />
  </svg>
);
const PhotoMemory = () => (
  <svg width="100%" height="100%" viewBox="0 0 400 500">
    <defs>
      <linearGradient id="pmg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d8b483" /><stop offset="100%" stopColor="#7a5c3e" />
      </linearGradient>
      <radialGradient id="pmv" cx="50%" cy="45%" r="72%">
        <stop offset="55%" stopColor="rgba(0,0,0,0)" /><stop offset="100%" stopColor="rgba(30,18,8,0.6)" />
      </radialGradient>
    </defs>
    <rect width="400" height="500" fill="url(#pmg)" />
    <circle cx="318" cy="86" r="34" fill="rgba(255,240,205,0.8)" />
    <g fill="rgba(46,30,20,0.92)">
      <circle cx="165" cy="190" r="52" />
      <path d="M113 190 a52 52 0 0 1 104 0 l10 66 -124 0 z" />
      <ellipse cx="165" cy="392" rx="80" ry="126" />
      <circle cx="272" cy="302" r="37" />
      <ellipse cx="272" cy="432" rx="54" ry="88" />
    </g>
    <path d="M208 322 Q252 352 262 384" stroke="rgba(46,30,20,0.92)" strokeWidth="21" fill="none" strokeLinecap="round" />
    <rect width="400" height="500" fill="url(#pmv)" />
  </svg>
);

const Bubble = ({t, at, text, time}) => {
  if (t < at) return null;
  const pop = spring({frame: Math.max(0, (t - at) * FPS), fps: FPS, config: {damping: 16, stiffness: 260}});
  return (
    <div style={{alignSelf: 'flex-start', maxWidth: '82%', background: '#1f2c34', color: '#e9edef',
      borderRadius: '4px 18px 18px 18px', padding: '16px 20px 10px', marginBottom: 16,
      transform: `scale(${0.85 + pop * 0.15})`, transformOrigin: '0 100%', opacity: Math.min(1, pop * 1.4),
      boxShadow: '0 4px 14px rgba(0,0,0,0.45)', fontFamily: 'system-ui, sans-serif'}}>
      <div style={{fontSize: 33, lineHeight: 1.32}}>{text}</div>
      <div style={{fontSize: 21, color: '#8696a0', textAlign: 'right', marginTop: 4}}>{time}</div>
    </div>
  );
};
const Typing = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  return (
    <div style={{alignSelf: 'flex-start', background: '#1f2c34', borderRadius: '4px 18px 18px 18px',
      padding: '18px 24px', marginBottom: 16, display: 'flex', gap: 8}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 13, height: 13, borderRadius: '50%', background: '#aebac1',
          opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 5 - i * 0.9))}} />
      ))}
    </div>
  );
};

const ChatUI = ({t}) => {
  const o = seg(t, 8, 8.7) * (1 - seg(t, 34.6, 35.3));
  if (o <= 0) return null;
  const tremble = t > 20.5 ? Math.sin(t * 31) * 1.6 : 0;
  return (
    <div style={{position: 'absolute', left: 62, top: 118, width: 596, height: 942, zIndex: 20,
      opacity: o, transform: `translateX(${tremble}px) rotate(${tremble * 0.06}deg)`,
      background: '#0b141a', borderRadius: 44, overflow: 'hidden',
      border: '3px solid rgba(255,255,255,0.16)',
      boxShadow: '0 18px 44px rgba(0,0,0,0.8)',
      fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column'}}>
      <div style={{background: '#1f2c34', padding: '26px 28px 20px', display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 68, height: 68, borderRadius: '50%', overflow: 'hidden', flexShrink: 0}}>
          <IbuAvatar size={68} />
        </div>
        <div>
          <div style={{color: '#e9edef', fontSize: 38, fontWeight: 700}}>Ibu</div>
          <div style={{color: '#8696a0', fontSize: 25}}>terakhir dilihat 3 tahun lalu</div>
        </div>
        <div style={{marginLeft: 'auto', color: '#aebac1', fontSize: 34, letterSpacing: 6}}>⋮</div>
      </div>
      <div style={{flex: 1, padding: '30px 26px', display: 'flex', flexDirection: 'column',
        background: 'radial-gradient(ellipse at 50% 30%, #12202a 0%, #0b141a 75%)'}}>
        <div style={{alignSelf: 'center', background: '#182229', color: '#8696a0', fontSize: 23,
          borderRadius: 12, padding: '8px 20px', marginBottom: 26}}>HARI INI</div>
        <Bubble t={t} at={8.2} text="Nak, jangan lupa makan. Ibu sudah masak." time="02.13" />
        <Typing t={t} from={15.7} to={16.9} />
        <Bubble t={t} at={16.9} text="Nak, maafkan Ibu karena dulu sering memarahimu." time="02.17" />
        <Typing t={t} from={30.4} to={31.6} />
        <Bubble t={t} at={31.6} text="Nak, kalau kamu membaca ini, tolong buka lemari pakaian Ibu." time="02.21" />
      </div>
      <div style={{padding: '18px 24px 30px', display: 'flex', gap: 16, alignItems: 'center'}}>
        <div style={{flex: 1, background: '#1f2c34', borderRadius: 999, color: '#8696a0',
          fontSize: 28, padding: '18px 28px'}}>Ketik pesan…</div>
        <div style={{width: 66, height: 66, borderRadius: '50%', background: '#00a884',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 32}}>➤</div>
      </div>
    </div>
  );
};

const ProfileCard = ({t}) => {
  const o = seg(t, 23.6, 24.4) * (1 - seg(t, 29.4, 30.2));
  if (o <= 0) return null;
  const zoom = 1 + seg(t, 24.4, 29.4) * 0.07;
  return (
    <div style={{position: 'absolute', left: 86, top: 150, width: 548, zIndex: 25, opacity: o,
      transform: `scale(${zoom})`, background: '#101a21', borderRadius: 36, overflow: 'hidden',
      border: '3px solid rgba(255,255,255,0.14)', boxShadow: '0 18px 44px rgba(0,0,0,0.8)',
      fontFamily: 'system-ui, sans-serif'}}>
      <div style={{height: 560}}><PhotoMemory /></div>
      <div style={{padding: '26px 32px 34px'}}>
        <div style={{color: '#e9edef', fontSize: 42, fontWeight: 700}}>Ibu</div>
        <div style={{color: '#aebac1', fontSize: 29, marginTop: 8}}>Status: foto kami, saat aku masih kecil.</div>
        <div style={{color: '#667781', fontSize: 25, marginTop: 6}}>terakhir dilihat 3 tahun lalu</div>
      </div>
    </div>
  );
};

export const PesanDariIbu = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [handle] = useState(() => delayRender('load-sculta-glb'));
  useEffect(() => {
    let alive = true;
    createScene(canvasRef.current).then((s) => {
      if (!alive) return;
      sceneRef.current = s; s.update(frame / FPS); continueRender(handle);
    }).catch((e) => { console.error(e); continueRender(handle); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (sceneRef.current) sceneRef.current.update(t); }, [t]);

  const clockO = seg(t, 0.4, 1.2) * (1 - seg(t, 7.4, 8.2));
  const bannerO = seg(t, 4.6, 5.1) * (1 - seg(t, 7.6, 8.1));
  const finalO = seg(t, 54.6, 55.3) * (1 - seg(t, 58.6, 59.3));
  const closeO = seg(t, 59.2, 60.4);
  const grainX = (frame * 37) % 120, grainY = (frame * 53) % 120;

  return (
    <AbsoluteFill style={{background: '#05080f'}}>
      <canvas ref={canvasRef} width={720} height={1280} style={{width: 720, height: 1280}} />
      {/* sinematik grade + vignette */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(16,32,58,0.20), transparent 34%, transparent 68%, rgba(8,4,2,0.34))', zIndex: 5}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 44%, transparent 42%, rgba(0,0,0,0.62) 100%)', zIndex: 6}} />

      {clockO > 0 && (
        <div style={{position: 'absolute', top: 128, width: '100%', textAlign: 'center', opacity: clockO, zIndex: 15,
          fontFamily: 'Georgia, serif', color: '#e8eef6'}}>
          <div style={{fontSize: 132, fontWeight: 700, letterSpacing: 6, textShadow: '0 0 46px rgba(140,190,240,0.55), 0 4px 18px #000'}}>02.13</div>
          <div style={{fontSize: 34, fontStyle: 'italic', color: '#b9c9dc', textShadow: '0 2px 10px #000'}}>tengah malam, hujan di luar jendela…</div>
        </div>
      )}

      {bannerO > 0 && (
        <div style={{position: 'absolute', top: 330, left: 70, right: 70, zIndex: 18, opacity: bannerO,
          transform: `translateY(${(1 - bannerO) * -36}px)`,
          background: 'rgba(24,34,42,0.94)', borderRadius: 30, padding: '22px 28px',
          display: 'flex', gap: 20, alignItems: 'center', fontFamily: 'system-ui, sans-serif',
          boxShadow: '0 14px 36px rgba(0,0,0,0.8)',
          border: '2px solid rgba(255,255,255,0.12)'}}>
          <div style={{width: 74, height: 74, borderRadius: '50%', overflow: 'hidden', flexShrink: 0}}>
            <IbuAvatar size={74} />
          </div>
          <div>
            <div style={{color: '#e9edef', fontSize: 36, fontWeight: 700}}>Ibu <span style={{color: '#8696a0', fontSize: 25, fontWeight: 400}}>· sekarang</span></div>
            <div style={{color: '#c3cfd6', fontSize: 31, marginTop: 4}}>Nak, jangan lupa makan. Ibu sudah masak.</div>
          </div>
        </div>
      )}

      <ChatUI t={t} />
      <ProfileCard t={t} />

      {finalO > 0 && (
        <div style={{position: 'absolute', left: 56, right: 56, bottom: 196, zIndex: 26, opacity: finalO,
          transform: `translateY(${(1 - finalO) * 40}px)`,
          background: 'rgba(16,26,33,0.96)', borderRadius: 30, padding: '26px 30px',
          display: 'flex', gap: 20, fontFamily: 'system-ui, sans-serif',
          boxShadow: '0 14px 36px rgba(0,0,0,0.85)',
          border: '2px solid rgba(255,201,138,0.35)'}}>
          <div style={{width: 70, height: 70, borderRadius: '50%', overflow: 'hidden', flexShrink: 0}}>
            <IbuAvatar size={70} />
          </div>
          <div>
            <div style={{color: '#e9edef', fontSize: 34, fontWeight: 700}}>Ibu <span style={{color: '#8696a0', fontSize: 24, fontWeight: 400}}>· 02.31</span></div>
            <div style={{color: '#e6edf1', fontSize: 33, lineHeight: 1.35, marginTop: 5}}>
              Terima kasih sudah membaca pesan terjadwalku, Nak. Sekarang Ibu bisa tenang.
            </div>
          </div>
        </div>
      )}

      <Captions t={t} />

      {closeO > 0 && (
        <AbsoluteFill style={{background: `rgba(0,0,0,${closeO})`, zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 70}}>
          <div style={{textAlign: 'center', opacity: seg(t, 60.2, 61.4), fontFamily: 'Georgia, serif'}}>
            <div style={{color: '#f2e7d3', fontSize: 52, fontStyle: 'italic', lineHeight: 1.45,
              textShadow: '0 0 34px rgba(255,201,138,0.4)'}}>
              Kadang, cinta seseorang tetap terasa bahkan setelah kepergiannya.
            </div>
            <div style={{color: '#8fa3b8', fontSize: 29, marginTop: 44, fontFamily: 'system-ui, sans-serif'}}>
              Pesan dari Ibu yang Sudah Meninggal
            </div>
          </div>
        </AbsoluteFill>
      )}

      <Sequence from={Math.round(NARR_OFFSET * FPS)}>
        <Audio src={staticFile('narasi.mp3')} volume={1} />
      </Sequence>
      <Audio src={staticFile('musik.wav')} volume={0.6} />
    </AbsoluteFill>
  );
};
