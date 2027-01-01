import React from "react";
import {Composition, registerRoot} from "remotion";
import {LokerNomor13, DURATION_S} from "./Video.jsx";
const Root = () => (
  <Composition id="LokerNomor13" component={LokerNomor13}
    durationInFrames={DURATION_S * 30} fps={30} width={720} height={1280} />
);
registerRoot(Root);
