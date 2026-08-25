'use client';

import { ReactNode } from 'react';

interface PlayerRigProps {
    position?: string;
    rotation?: string;
    children?: ReactNode;
    fly?: boolean;
    speed?: number;
    near?: number;
    far?: number;
    showReticle?: boolean;
    reticleColor?: string;
    movementControls?: string;

    // Scale XR headset/controller movement independently
    // from the world.
    cameraParentScale?: number;

    extraRigAttributes?: Record<string, string>;
    extraCameraAttributes?: Record<string, string>;
}

export default function PlayerRig({
    position = '0 1.6 0',
    rotation,
    children,
    fly = false,
    speed = 1.5,
    near = 0.1,
    far = 1000,
    showReticle = true,
    reticleColor = '#ffffff',
    movementControls,
    cameraParentScale = 1,
    extraRigAttributes = {},
    extraCameraAttributes = {}
}: PlayerRigProps) {
    const movementControlsStr =
        movementControls ||
        `speed: ${speed}; fly: ${fly ? 'true' : 'false'};`;

    const cameraScale =
        `${cameraParentScale} ${cameraParentScale} ${cameraParentScale}`;

    return (
        <a-entity
            id="rig"
            position={position}
            {...(rotation ? { rotation } : {})}
            movement-controls={movementControlsStr}
            {...extraRigAttributes}
        >
            {/* 
                XR scale wrapper.

                The Quest headset tracks movement in normal
                real-world units. This wrapper converts that
                movement to the coordinate scale used by a scene.
            */}
            <a-entity scale={cameraScale}>
                <a-entity
                    camera={`near: ${near}; far: ${far}`}
                    look-controls=""
                    {...extraCameraAttributes}
                >
                    {children || (
                        showReticle && (
                            <a-entity position="0 0 -1">
                                <a-ring
                                    radius-inner="0.015"
                                    radius-outer="0.02"
                                    color={reticleColor}
                                    material="shader: flat; opacity: 0.8"
                                />
                            </a-entity>
                        )
                    )}
                </a-entity>

                <a-entity meta-touch-controls="hand: left" />
                <a-entity meta-touch-controls="hand: right" />
            </a-entity>
        </a-entity>
    );
}