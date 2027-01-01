import React from "react";
import {Composition, registerRoot} from "remotion";
import {DesignStill} from "./Design.jsx";
import {AvatarStill} from "./Avatar.jsx";
import {Avatar2DStill} from "./Avatar2D.jsx";
import {Avatar2DBaruStill} from "./Avatar2DBaru.jsx";
import {AvatarGayaStill} from "./AvatarGaya.jsx";
import {PerisaiRetakBabak2, DURATION_S} from "./Video2D.jsx";
const Root = () => (<>
  <Composition id="Desain1" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Desain2" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Desain3" component={DesignStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="Avatar1" component={AvatarStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Avatar2" component={AvatarStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Avatar3" component={AvatarStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="Avatar2D1" component={Avatar2DStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Avatar2D2" component={Avatar2DStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Avatar2D3" component={Avatar2DStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="Avatar2DBaru1" component={Avatar2DBaruStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="Avatar2DBaru2" component={Avatar2DBaruStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="Avatar2DBaru3" component={Avatar2DBaruStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="AvatarGaya1" component={AvatarGayaStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 1}} />
  <Composition id="AvatarGaya2" component={AvatarGayaStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 2}} />
  <Composition id="AvatarGaya3" component={AvatarGayaStill} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{variant: 3}} />
  <Composition id="PerisaiRetakBabak2" component={PerisaiRetakBabak2} durationInFrames={DURATION_S * 30} fps={30} width={720} height={1280} />
</>);
registerRoot(Root);
