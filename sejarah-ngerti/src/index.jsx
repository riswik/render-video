import {registerRoot,Composition} from 'remotion';
import React from 'react';
import {Desain1,Desain2,Desain3} from './Design.jsx';
import {BorobudurFull,TOTAL} from './Full.jsx';
import {Borobudur3D} from './Boro3D.jsx';
import {Borobudur3D2} from './Boro3D2.jsx';
import {Borobudur3DFull,TOTAL3D} from './BoroFull.jsx';
function Root(){return <>
<Composition id="Desain1" component={Desain1} durationInFrames={30} fps={30} width={720} height={1280}/>
<Composition id="Desain2" component={Desain2} durationInFrames={30} fps={30} width={720} height={1280}/>
<Composition id="Desain3" component={Desain3} durationInFrames={30} fps={30} width={720} height={1280}/>
<Composition id="BorobudurFull" component={BorobudurFull} durationInFrames={TOTAL} fps={30} width={720} height={1280}/>
<Composition id="Borobudur3D" component={Borobudur3D} durationInFrames={300} fps={30} width={720} height={1280}/>
<Composition id="Borobudur3D2" component={Borobudur3D2} durationInFrames={300} fps={30} width={720} height={1280}/>
<Composition id="Borobudur3DFull" component={Borobudur3DFull} durationInFrames={TOTAL3D} fps={30} width={720} height={1280}/>
</>;}
registerRoot(Root);
