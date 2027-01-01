import React from "react";
import {Composition, registerRoot} from "remotion";
import {DesignStill} from "./Design.jsx";
import {Video, FPS, DUR} from "./Video.jsx";
const Root = () => (<>
  <Composition id="Desain1" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Desain2" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Desain3" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="SambalBuLastri" component={Video} durationInFrames={FPS*DUR} fps={FPS} width={720} height={1280} />
</>);
registerRoot(Root);
