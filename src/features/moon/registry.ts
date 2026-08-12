import { registerMoonTerrain } from './aframe-components/moon-terrain';
import { registerMoonClamp } from './aframe-components/moon-clamp';
import { registerMoonMaterials } from './aframe-components/moon-materials';
import { registerCameraTracker } from '../vr/aframe-components/camera-tracker';

export const registerMoonComponents = (AFRAME: any, THREE: any) => {
    if (!AFRAME || !THREE) return;

    registerMoonTerrain(AFRAME, THREE);
    registerMoonClamp(AFRAME, THREE);
    registerMoonMaterials(AFRAME, THREE);
    registerCameraTracker(AFRAME, THREE);
};
