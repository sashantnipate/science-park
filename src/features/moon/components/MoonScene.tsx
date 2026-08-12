'use client';

import BaseVRScene from '@/features/vr/components/BaseVRScene';
import MoonPlayerRig from './MoonPlayerRig';
import { registerMoonComponents } from '../registry';

export default function MoonScene() {
    return (
        <BaseVRScene
            onAFrameLoad={registerMoonComponents}
            backgroundColor="#000000"
            fogConfig="type: linear; color: #060606; near: 35; far: 260"
            rendererConfig="toneMapping: ACESFilmic; exposure: 1.2; shadowMap: pcfsoft; powerPreference: high-performance; colorManagement: true; antialias: true"
            modelSteps={[
                { id: 'sky', label: 'Loading Moon Sky' },
                { id: 'terrain', label: 'Preparing Lunar Surface' },
                { id: 'rover', label: 'Positioning Vikram and Pragyan' },
            ]}
            backgroundImage="/models/moon-env-loading.png"

        >
            <a-entity light="type: directional; intensity: 1.8; castShadow: true; shadowMapWidth: 1024; shadowMapHeight: 1024; shadowCameraLeft: -15; shadowCameraRight: 15; shadowCameraTop: 15; shadowCameraBottom: -15; shadowCameraNear: 0.1; shadowCameraFar: 100; shadowBias: -0.0002" position="-30 40 -10"></a-entity>
            <a-light type="directional" position="0 2 2" intensity="0.25" color="#ffffff"></a-light>
            <a-light type="hemisphere" color="#ffffff" groundColor="#111111" intensity="0.15"></a-light>

            {/* EARTH MODEL */}
            <a-gltf-model
                src="/models/earth.glb"
                position="0 8 -30"
                rotation="-30 190 0"
                scale="0.1 0.1 0.1"
                earth-material-fix
            ></a-gltf-model>

            {/* MOON TERRAIN MODEL */}
            <a-gltf-model
                id="moonTerrain"
                src="/models/moon_surface.glb"
                position="0 0 0"
                rotation="0 0 0"
                scale="1 1 1"
                moon-terrain
            ></a-gltf-model>

            {/* VIKRAM LANDER MODEL */}
            <a-gltf-model
                src="/models/vikram_lander.glb"
                position="0 0 -0.05"
                rotation="0 180 0"
                scale="0.03 0.03 0.03"
                lander-material-fix
                moon-surface-snap
            ></a-gltf-model>

            {/* PRAGYAN ROVER MODEL */}
            <a-gltf-model
                src="/models/pragyan_rover.glb"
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
