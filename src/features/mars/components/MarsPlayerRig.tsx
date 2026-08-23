'use client';

import { ReactNode } from 'react';

import CameraPosDevTool
    from '@/features/vr/components/CameraPosDevTool';

import PlayerRig
    from '@/features/vr/components/PlayerRig';

interface MarsPlayerRigProps {
    position: string;
    rotation?: string;
    terrainId: string;
    playerHeight?: number;
    children?: ReactNode;
    enableDevTool?: boolean;
}

export default function MarsPlayerRig({
    position,
    rotation = '0 0 0',
    terrainId,
    playerHeight = 13.0,
    children,
    enableDevTool = true
}: MarsPlayerRigProps) {
    return (
        <PlayerRig
            position={position}
            rotation={rotation}
            near={0.1}
            far={50000}

            /*
             * Normal walking mode before
             * entering the rover.
             *
             * Once rover mode starts,
             * rover-proximity-trigger removes
             * movement-controls from the rover/
             * drive flow as required.
             */
            movementControls="
                speed: 1.5;
                fly: false;
            "

            /*
             * Terrain follows the PLAYER only.
             *
             * Rover has its own terrain system.
             */
            extraRigAttributes={{
                'terrain-walker':
                    `terrain: #${terrainId}; playerHeight: ${playerHeight}`
            }}

            /*
             * VERY IMPORTANT:
             *
             * Do NOT add camera-tracker here.
             *
             * Rover driver mode creates:
             *
             * roverCamRig
             *      ↓
             * roverDriveCam
             *
             * and directly activates that camera.
             */
            extraCameraAttributes={{}}
        >
            {enableDevTool && (
                <CameraPosDevTool />
            )}

            {children || (
                <a-entity position="0 0 -1">
                    <a-ring
                        radius-inner="0.015"
                        radius-outer="0.02"
                        color="#ffffff"
                        material="
                            shader: flat;
                            opacity: 0.8;
                        "
                    />
                </a-entity>
            )}
        </PlayerRig>
    );
}