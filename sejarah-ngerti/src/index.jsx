import {registerRoot,Composition} from 'remotion';
import React from 'react';
import {Borobudur3D2} from './Boro3D2.jsx';
function Root(){return <Composition id="Borobudur3D2" component={Borobudur3D2} durationInFrames={300} fps={30} width={720} height={1280}/>;}
registerRoot(Root);
