import React from "react";
import {Composition, registerRoot} from "remotion";
import {PenumpangTerakhir, DURATION_S} from "./Video.jsx";

const Root = () => (
  <Composition
    id="PenumpangTerakhir"
    component={PenumpangTerakhir}
    durationInFrames={DURATION_S * 30}
    fps={30}
    width={720}
    height={1280}
  />
);
registerRoot(Root);
