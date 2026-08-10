'use client';
import { ReactNode } from 'react';
import CameraPosDevTool from '@/features/vr/components/CameraPosDevTool';
import PlayerRig from '@/features/vr/components/PlayerRig';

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
    rotation,
    terrainId,
    playerHeight = 8.0, // Set to 8.0 to comfortably clear ground level
    children,
    enableDevTool = true
}: MarsPlayerRigProps) {
    return (
        <PlayerRig
            position={position}
            rotation={rotation}
            near={0.1}
            far={50000}
            movementControls="speed: 1.5; fly: false;"
            extraRigAttributes={{
                'terrain-walker': `terrain: #${terrainId}; playerHeight: ${playerHeight}`
            }}
            extraCameraAttributes={{
                'camera-tracker': ''
            }}
        >
            {enableDevTool && <CameraPosDevTool />}
            {children || (
                <a-entity position="0 0 -1">
                    <a-ring
                        radius-inner="0.015"
                        radius-outer="0.02"
                        color="#ffffff"
                        material="shader: flat; opacity: 0.8"
                    ></a-ring>
                </a-entity>
            )}
        </PlayerRig>
    );
}