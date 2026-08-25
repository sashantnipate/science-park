'use client';

import { ReactNode } from 'react';
import CameraPosDevTool from '@/features/vr/components/CameraPosDevTool';
import PlayerRig from '@/features/vr/components/PlayerRig';

interface MoonPlayerRigProps {
    position: string;
    rotation?: string;
    children?: ReactNode;
    enableDevTool?: boolean;
}

export default function MoonPlayerRig({
    position,
    rotation,
    children,
    enableDevTool = false,
}: MoonPlayerRigProps) {
    return (
        <PlayerRig
            position={position}
            rotation={rotation}
            near={0.01}
            far={150}
            movementControls="speed: 0.005; fly: false;"
            cameraParentScale={0.03}
            extraRigAttributes={{
                'moon-ground-clamping': 'eyeHeight: 0.03',
            }}
            extraCameraAttributes={{
                'camera-tracker': '',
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
                    />
                </a-entity>
            )}
        </PlayerRig>
    );
}