'use client';
import { ReactNode } from 'react';

interface MarsPlayerRigProps {
    position: string;
    terrainId: string;
    children?: ReactNode;
}

export default function MarsPlayerRig({ position, terrainId, children }: MarsPlayerRigProps) {
    return (
        <a-entity
            id="rig"
            position={position}
            movement-controls="speed: 1.5; fly: false;"
            terrain-walker={`terrain: #${terrainId}; playerHeight: 30.0`}
        >
            <a-entity camera="near: 0.1; far: 50000" look-controls="">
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
            </a-entity>
        </a-entity>
    );
}
