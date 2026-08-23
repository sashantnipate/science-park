'use client';

import { getModelUrl } from '@/lib/asset-resolver';
import BaseVRScene from '@/features/vr/components/BaseVRScene';
import MarsPlayerRig from './MarsPlayerRig';
import { registerMarsComponents } from '../registry';

export default function MarsScene() {
    return (
        <BaseVRScene
            onAFrameLoad={registerMarsComponents}
            backgroundImage={getModelUrl(
                'mars/mars-env-loading-image.png'
            )}
            fogConfig="type: linear; color: #d64622ff; near: 200; far: 1500"
            rendererConfig="
                powerPreference: high-performance;
                precision: mediump;
                antialias: false;
                colorManagement: true;
            "
            modelSteps={[
                {
                    id: 'marsSkyTex',
                    label: 'Loading Martian Skybox'
                },
                {
                    id: 'terrain',
                    label: 'Generating Martian Terrain'
                },
                {
                    id: 'rover',
                    label: 'Unpacking Curiosity Rover'
                }
            ]}
        >
            <a-assets timeout="120000">
                <img
                    id="marsSkyTex"
                    src={getModelUrl(
                        'mars/mars-sky.png'
                    )}
                    alt="Mars Sky"
                />
            </a-assets>

            {/* =================================================
                SKY
            ================================================= */}

            <a-sky
                src="#marsSkyTex"
                rotation="0 0 0"
                radius="4500"
                material="fog: false"
            />

            {/* =================================================
                AMBIENT LIGHT
            ================================================= */}

            <a-entity
                light="
                    type: ambient;
                    intensity: 3.0;
                    color: #ffd6c2;
                "
            />

            {/* =================================================
                SUN
            ================================================= */}

            <a-entity
                light="
                    type: directional;
                    intensity: 2.5;
                    color: #fff1e0;
                    castShadow: true;
                    shadowMapWidth: 1024;
                    shadowMapHeight: 1024;
                    shadowCameraFar: 800;
                    shadowCameraTop: 300;
                    shadowCameraBottom: -300;
                    shadowCameraLeft: 300;
                "
                position="40 100 30"
            />

            {/* =================================================
                MARTIAN TERRAIN
            ================================================= */}

            <a-entity
                id="terrain"
                gltf-model={getModelUrl(
                    'mars/mars_landscape.glb'
                )}
                position="0 0 0"
                rotation="0 0 0"
                scale="1000 1000 1000"
                shadow="cast: false; receive: true"
                mars-surface="
                    roughness: 0.88;
                    metalness: 0.0;
                "
            />

            {/* =================================================
                CURIOSITY ROVER
            ================================================= */}

            <a-entity
                id="rover"

                gltf-model={getModelUrl(
                    'mars/nasa_curiosity_clean.glb'
                )}

                /*
                 * Used only before entering
                 * rover driving mode.
                 *
                 * Once driver mode starts,
                 * rover-proximity-trigger removes it.
                 */
                rover-snapper="
                    terrain: #terrain;
                    heightOffset: 0.2;
                "

                /*
                 * Main rover driving controller.
                 */
                rover-proximity-trigger="
                    terrain: #terrain;

                    triggerDistance: 50;
                    holdDuration: 2000;

                    heightOffset: 0.2;
                    uiHeightOffset: 20;

                    maxSpeed: 30;
                    reverseSpeed: 15;

                    acceleration: 18;
                    reverseAcceleration: 12;
                    deceleration: 20;

                    turnSpeed: 0.9;

                    /*
                     * Curiosity GLB front = local -Z.
                     */
                    forwardSign: -1;

                    wheelRadius: 0.8;

                    /*
                     * Chase camera.
                     */
                    cameraDistance: 32;
                    cameraHeight: 25;
                    cameraLookHeight: 8;

                    cameraFollowSpeed: 5;
                    cameraLookSpeed: 7;
                "

                /*
                 * Keep the animation component
                 * so the GLB clips are available.
                 *
                 * When entering driver mode,
                 * rover-proximity-trigger removes
                 * this component and freezes the
                 * animation at the last frame.
                 */
                animation-mixer="
                    clip: *;
                    loop: once;
                    clampWhenFinished: true;
                    timeScale: 1;
                "

                /*
                 * Original rover placement.
                 */
                position="-23.62 1.33 97.89"
                rotation="-25.0 -29.5 0.0"
                scale="6 6 6"
            />

            {/* =================================================
                PLAYER RIG
            ================================================= */}

            <MarsPlayerRig
                position="-30.07 -3.57 136.21"
                rotation="0 0 0"
                terrainId="terrain"
                playerHeight={13.0}
                enableDevTool={false}
            />
        </BaseVRScene>
    );
}