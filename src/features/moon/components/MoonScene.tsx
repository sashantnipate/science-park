'use client';

import BaseVRScene from '@/features/vr/components/BaseVRScene';
import MoonPlayerRig from './MoonPlayerRig';
import { registerMoonComponents } from '../registry';
import { getModelUrl } from '@/lib/asset-resolver';

export default function MoonScene() {
    return (
        <BaseVRScene
            onAFrameLoad={registerMoonComponents}
            backgroundColor="#000000"
            fogConfig="type: linear; color: #020202; near: 50; far: 300"
            rendererConfig="toneMapping: ACESFilmic; exposure: 1.4; shadowMap: pcfsoft; powerPreference: high-performance; colorManagement: true; antialias: true"
            modelSteps={[
                { id: 'sky', label: 'Loading Moon Sky' },
                { id: 'terrain', label: 'Preparing Lunar Surface' },
                { id: 'rover', label: 'Positioning Vikram and Pragyan' },
            ]}
            backgroundImage={getModelUrl('moon/moon-env-loading.png')}
        >
            {/* MAIN SUNLIGHT: Low-angle directional light for high-contrast, stark lunar shadows */}
            <a-entity
                light="type: directional; 
                       intensity: 4.0; 
                       color: #ffffff;
                       castShadow: true; 
                       shadowMapWidth: 2048; 
                       shadowMapHeight: 2048; 
                       shadowCameraLeft: -20; 
                       shadowCameraRight: 20; 
                       shadowCameraTop: 20; 
                       shadowCameraBottom: -20; 
                       shadowCameraNear: 0.1; 
                       shadowCameraFar: 150; 
                       shadowBias: -0.0001"
                position="40 25 -30">
            </a-entity>

            {/* AMBIENT LIGHTING: Low ground reflectance to mimic space blackness */}
            <a-light type="hemisphere" color="#dbe8ff" groundColor="#050505" intensity="0.3"></a-light>

            {/* BEHIND-THE-CAMERA FILL LIGHT: Moves with or shines behind player to fill dark faces */}
            <a-entity position="0 5 10">
                <a-light
                    type="directional"
                    intensity="1.2"
                    color="#e0e8ff"
                    castShadow="false">
                </a-light>
            </a-entity>

            {/* EARTH MODEL */}
            <a-gltf-model
                src={getModelUrl('earth.glb')}
                position="0 8 -30"
                rotation="-30 190 0"
                scale="0.1 0.1 0.1"
                earth-material-fix
            ></a-gltf-model>

            {/* MOON TERRAIN MODEL */}
            <a-gltf-model
                id="moonTerrain"
                src={getModelUrl('moon/moon_surface.glb')}
                position="0 0 0"
                rotation="0 0 0"
                scale="1 1 1"
                moon-terrain
            ></a-gltf-model>

            {/* VIKRAM LANDER MODEL */}
            <a-gltf-model
                src={getModelUrl('moon/vikram_lander.glb')}
                position="0 0 -0.05"
                rotation="0 180 0"
                scale="0.03 0.03 0.03"
                lander-material-fix
                moon-surface-snap
            ></a-gltf-model>

            {/* PRAGYAN ROVER MODEL */}
            <a-gltf-model
                src={getModelUrl('moon/pragyan_rover.glb')}
                position="0.10 0.02 0.15"
                rotation="-5.4 11.6 0.0"
                scale="0.0003 0.0003 0.0003"
                rover-material-fix
                moon-surface-snap
            ></a-gltf-model>

            <MoonPlayerRig position="0.06 0.06 0.31" />
        </BaseVRScene>
    );
}