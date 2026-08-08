'use client';
import { ReactNode } from 'react';

interface PlayerRigProps {
    position?: string;
    children?: ReactNode;
    fly?: boolean;
    speed?: number;
    near?: number;
    far?: number;
    showReticle?: boolean;
    reticleColor?: string;
}

export default function PlayerRig({
    position = '0 1.6 0',
    children,
    fly = false,
    speed = 1.5,
    near = 0.1,
    far = 1000,
    showReticle = true,
    reticleColor = '#ffffff'
}: PlayerRigProps) {
    return (
        <a-entity
            id="rig"
            position={position}
            movement-controls={`speed: ${speed}; fly: ${fly ? 'true' : 'false'};`}
        >
            <a-entity camera={`near: ${near}; far: ${far}`} look-controls="">
                {children || (showReticle && (
                    <a-entity position="0 0 -1">
                        <a-ring
                            radius-inner="0.015"
                            radius-outer="0.02"
                            color={reticleColor}
                            material="shader: flat; opacity: 0.8"
                        />
                    </a-entity>
                ))}
            </a-entity>
        </a-entity>
    );
}