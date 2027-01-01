import React from "react";
import {Composition, registerRoot} from "remotion";
import {KapalDesain} from "./Ship.jsx";
import {KapalVideo, DURATION_S} from "./Video.jsx";

const Root = () => (
  <>
    <Composition id="DesainKapal1" component={() => <KapalDesain variant={1} />} durationInFrames={30} fps={30} width={720} height={1280} />
    <Composition id="DesainKapal2" component={() => <KapalDesain variant={2} />} durationInFrames={30} fps={30} width={720} height={1280} />
    <Composition id="DesainKapal3" component={() => <KapalDesain variant={3} />} durationInFrames={30} fps={30} width={720} height={1280} />
    <Composition id="KapalVideo" component={KapalVideo} durationInFrames={DURATION_S * 30} fps={30} width={720} height={1280} />
  </>
);

registerRoot(Root);
