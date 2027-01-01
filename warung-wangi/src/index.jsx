import React from "react";
import {Composition, registerRoot} from "remotion";
import {DesignStill} from "./Design.jsx";
import {HybridVideo, FPS, DUR} from "./HybridVideo.jsx";
import {HybridStill} from "./Hybrid.jsx";
const Root = () => (<>
  <Composition id="Desain1" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Desain2" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Desain3" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="Hybrid1" component={HybridStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Hybrid2" component={HybridStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Hybrid3" component={HybridStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="SambalBuLastri" component={HybridVideo} durationInFrames={FPS*DUR} fps={FPS} width={720} height={1280} />
</>);
registerRoot(Root);
