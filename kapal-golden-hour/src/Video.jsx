import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from "remotion";
import {KapalDesain} from "./Ship.jsx";
import {CaptionKaraoke} from "./remocn/caption-karaoke.tsx";
import words from "./words.json";

export const DURATION_S = 54;
const CAPTIONS = words.map((w) => ({
  text: " " + w.text, startMs: w.startMs, endMs: w.endMs,
  timestampMs: w.startMs, confidence: 1,
}));

const fade = (t, a, b, c, d) =>
  interpolate(t, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

const StageLabel = ({t, from, to, big, small}) => {
  const o = fade(t, from, from + 0.7, to - 0.7, to);
  if (o <= 0) return null;
  const x = interpolate(o, [0, 1], [-26, 0]);
  return (
    <div style={{
      position: "absolute", top: 118, left: 44, opacity: o,
      transform: `translateX(${x}px)`,
      fontFamily: "Arial, Helvetica, sans-serif",
    }}>
      <div style={{
        display: "inline-block", background: "#c8f542", color: "#14210a",
        fontSize: 37, fontWeight: 900, letterSpacing: 1.5,
        padding: "5px 16px 7px", borderRadius: 6,
      }}>{big}</div>
      <div style={{
        marginTop: 9, color: "#fff", fontSize: 27, fontWeight: 700,
        textShadow: "0 2px 10px rgba(0,0,0,0.75)",
      }}>{small}</div>
    </div>
  );
};

export const KapalVideo = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const titleO = fade(t, 0.4, 1.4, 5.4, 6.6);
  const endO = fade(t, 46.5, 48, 52.6, 53.9);
  return (
    <AbsoluteFill style={{backgroundColor: "#191338"}}>
      <KapalDesain variant={3} animate />
      <Audio src={staticFile("audio.mp3")} />

      {/* judul pembuka */}
      <div style={{
        position: "absolute", top: 150, width: "100%", textAlign: "center",
        opacity: titleO, fontFamily: "Georgia, serif",
      }}>
        <div style={{
          color: "#ffe3b3", fontSize: 84, fontWeight: 900, letterSpacing: 6,
          textShadow: "0 4px 26px rgba(0,0,0,0.8)",
        }}>TITIP RINDU</div>
        <div style={{
          color: "#ffd9c9", fontSize: 30, letterSpacing: 4, marginTop: 8,
          textShadow: "0 2px 12px rgba(0,0,0,0.8)",
        }}>KAPAL PINISI DI SENJA UNGU</div>
      </div>

      {/* label tahap grafik (orisinal) */}
      <StageLabel t={t} from={8} to={14.5} big="MODELING KAYU" small="lambung pinisi dari kode" />
      <StageLabel t={t} from={16} to={22.5} big="OCEAN + REFLEKSI" small="gelombang, buih, pantulan planar" />
      <StageLabel t={t} from={24} to={30.5} big="PBR + ROUGHNESS" small="tekstur prosedural, AO, bayangan" />
      <StageLabel t={t} from={32.5} to={39} big="GOLDEN HOUR" small="layar tembus cahaya senja" />
      <StageLabel t={t} from={40.5} to={46} big="FOAM + HAZE" small="kabut jarak, jendela menyala" />

      {/* penutup */}
      <div style={{
        position: "absolute", bottom: 300, width: "100%", textAlign: "center",
        opacity: endO, fontFamily: "Georgia, serif", padding: "0 60px",
        boxSizing: "border-box",
      }}>
        <div style={{
          color: "#fff3df", fontSize: 46, fontWeight: 700, lineHeight: 1.35,
          textShadow: "0 3px 18px rgba(0,0,0,0.85)",
        }}>selalu ada rindu yang dititipkan,<br />selalu ada pulang yang dijanjikan</div>
      </div>

      {/* caption karaoke */}
      <div style={{position: "absolute", bottom: 96, width: "100%"}}>
        <CaptionKaraoke captions={CAPTIONS} fontSize={46} activeColor="#ffc978" />
      </div>
    </AbsoluteFill>
  );
};
