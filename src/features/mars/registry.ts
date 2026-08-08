import { registerTerrainWalker } from './aframe-components/terrain-walker';
import { registerRoverSnapper } from './aframe-components/rover-snapper';
import { registerDebugTerrain } from './aframe-components/debug-terrain';
import { registerAnimationDelayLoop } from './aframe-components/animation-delay-loop';

export const registerMarsComponents = (AFRAME: any, THREE: any) => {
    if (!AFRAME || !THREE) return;

    registerDebugTerrain(AFRAME, THREE);
    registerTerrainWalker(AFRAME, THREE);
    registerRoverSnapper(AFRAME, THREE);
    registerAnimationDelayLoop(AFRAME, THREE);
};
