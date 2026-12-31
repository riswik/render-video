import React from "react";
import {Composition, registerRoot} from "remotion";
import {AyamKaburPasar, DURATION_S} from "./Video.jsx";
const Root = () => (
  <Composition id="AyamKaburPasar" component={AyamKaburPasar}
    durationInFrames={DURATION_S * 30} fps={30} width={720} height={1280} />
);
registerRoot(Root);
