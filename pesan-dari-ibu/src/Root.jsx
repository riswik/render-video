import {Composition} from 'remotion';
import {PesanDariIbu, FPS, DURATION_S} from './Video';
export const Root = () => (
  <Composition id="PesanDariIbu" component={PesanDariIbu}
    durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={720} height={1280} />
);
