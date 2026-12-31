import React from "react";
import {Composition, registerRoot} from "remotion";
import {Lari90Detik, DURATION_S} from "./Video.jsx";
const Root = () => (
  <Composition id="Lari90Detik" component={Lari90Detik}
    durationInFrames={DURATION_S * 30} fps={30} width={720} height={1280} />
);
registerRoot(Root);
