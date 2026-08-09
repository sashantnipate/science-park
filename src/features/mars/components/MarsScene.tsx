'use client';
import { getModelUrl } from '@/lib/asset-resolver';
import BaseVRScene from '@/features/vr/components/BaseVRScene';
import MarsPlayerRig from './MarsPlayerRig';
import { registerMarsComponents } from '../registry';

export default function MarsScene() {
    return (
        <BaseVRScene
            onAFrameLoad={registerMarsComponents}
            backgroundImage={getModelUrl('mars-env-loading-image.png')}
            fogConfig="type: exponential; color: #cf4a27; density: 0.0025"
            rendererConfig="colorManagement: true; physicallyCorrectLights: true; antialias: true"
            modelSteps={[
                { id: 'marsSkyTex', label: 'Loading Martian Skybox' },
                { id: 'terrain', label: 'Generating Martian Terrain' },
                { id: 'rover', label: 'Unpacking Curiosity Rover' },
            ]}
        >
            <a-assets timeout="120000">
                <img id="marsSkyTex" src={getModelUrl('mars-sky.png')} alt="Mars Sky" />
            </a-assets>

            <a-sky src="#marsSkyTex" rotation="0 0 0"></a-sky>

            <a-entity light="type: ambient; intensity: 1.2; color: #ffd6c2"></a-entity>
            <a-entity
                light="type: directional; intensity: 2.5; color: #ffe3b3; castShadow: true"
                position="20 40 10"
            ></a-entity>

            <a-plane
                color="#cf4a27"
                rotation="-90 0 0"
                position="0 -5 0"
                scale="10000 10000 1"
                material="roughness: 1.0; metalness: 0.0"
            ></a-plane>

            {/* Mars Landscape Terrain (50x Scale) */}
            <a-entity
                id="terrain"
                debug-terrain=""
                gltf-model={getModelUrl('mars_landscape.glb')}
                position="0 0 0"
                rotation="0 0 0"
                scale="50 50 50"
            ></a-entity>

            {/* Curiosity Rover (Z=180 orientation fix + slope snapper + animation loop) */}
            <a-entity
                id="rover"
                gltf-model={getModelUrl('nasa_curiosity_clean.glb')}
                rover-snapper="terrain: #terrain; heightOffset: 0.2"
                animation-mixer="clip: *; loop: once; clampWhenFinished: true; timeScale: 1"
                animation-delay-loop="delay: 60000"
                position="-44.99 10 -190.68"
                rotation="0 0 180"
                scale="25 25 25"
            ></a-entity>

            {/* Player Rig with Safe Human Eye Level & Surface Boundary Control */}
            <MarsPlayerRig
                position="147.19 41.28 -108.81"
                rotation="8.0 58.8 0.0"
                terrainId="terrain"
                enableDevTool={false}
            />
        </BaseVRScene>
    );
}