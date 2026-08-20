'use client';

import { useEffect, useRef, useState } from 'react';

import BaseVRScene from '@/features/vr/components/BaseVRScene';
import CameraPosDevTool from '@/features/vr/components/CameraPosDevTool';
import { registerCameraTracker } from '@/features/vr/aframe-components/camera-tracker';
import { getModelUrl } from '@/lib/asset-resolver';
import { registerSolarEclipseComponents } from '../registry';

export default function SolarEclipseScene() {
    const isDevMode = process.env.NODE_ENV === 'development';
    const [freeCamActive, setFreeCamActive] = useState(true);

    const freeCamRef = useRef<HTMLElement | null>(null);
    const surfaceCamRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        (window as any).freeCamActive = freeCamActive;

        // A-Frame elements extend HTMLElement with a 3-arg setAttribute overload.
        // Cast to `any` to avoid the TS error on the standard 2-arg HTMLElement signature.
        type AFrameEl = { hasLoaded?: boolean; setAttribute: (...args: any[]) => void } | null;
        const freeCam = freeCamRef.current as AFrameEl;
        const surfaceCam = surfaceCamRef.current as AFrameEl;
        if (!freeCam || !surfaceCam) return;

        if (freeCam.hasLoaded) {
            freeCam.setAttribute('camera', 'active', freeCamActive ? 'true' : 'false');
        }
        if (surfaceCam.hasLoaded) {
            surfaceCam.setAttribute('camera', 'active', !freeCamActive ? 'true' : 'false');
        }
    }, [freeCamActive]);

    return (
        <BaseVRScene
            onAFrameLoad={(AFRAME, THREE) => {
                registerSolarEclipseComponents(AFRAME, THREE);
                registerCameraTracker(AFRAME, THREE);
            }}
            backgroundColor="#0b0f18"
            rendererConfig="
                powerPreference: high-performance;
                precision: mediump;
                antialias: false;
                colorManagement: true;
            "
            backgroundImage={getModelUrl('solar-eclipse/solar-elipse-env-loading.png')}
            modelSteps={[
                {
                    id: 'assets',
                    label: 'Loading Eclipse Assets',
                },
                {
                    id: 'scene',
                    label: 'Aligning Earth and Moon',
                },
                {
                    id: 'controls',
                    label: 'Preparing Camera Controls',
                },
            ]}
        >
            <a-assets timeout="120000">
                <img
                    id="sun-texture"
                    src="https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/lava/lavatile.jpg"
                    crossOrigin="anonymous"
                />
                <img
                    id="moon-texture"
                    src="https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/moon_1024.jpg"
                    crossOrigin="anonymous"
                />
                <img
                    id="earth-texture"
                    src="https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/earth_atmos_2048.jpg"
                    crossOrigin="anonymous"
                />
            </a-assets>

            {/* EXACT SAME ECLIPSE COMPONENT */}
            <a-entity
                id="scene-controller"
                eclipse-studio="
                    moon: #moon;
                    sun: #sun;
                    flare: #diamond-flare
                "
            />

            {/* EXACT SAME SUN LIGHT */}
            <a-entity
                id="sun-light"
                position="-6 -29 -1327"
                light="
                    type: directional;
                    color: #fff8ee;
                    intensity: 3.5;
                    castShadow: true;
                    shadowCameraFar: 5000;
                    shadowCameraNear: 1;
                    shadowCameraTop: 500;
                    shadowCameraBottom: -500;
                    shadowCameraLeft: -500;
                    shadowCameraRight: 500;
                "
            />

            {/* SUN */}
            <a-entity
                id="sun"
                position="-6 -29 -1327"
            >
                <a-sphere
                    id="sun-sphere"
                    radius="256"
                    src="#sun-texture"
                    material="
                        shader: flat;
                        color: #ffaa33
                    "
                />

                <a-sphere
                    id="diamond-flare"
                    position="22 0 2"
                    radius="8"
                    material="
                        shader: flat;
                        color: #ffffff;
                        transparent: true;
                        opacity: 0;
                    "
                />
            </a-entity>

            {/* FREE FLY CAMERA (sidewise starting view) */}
            <a-entity
                id="freeCamRig"
                position="-213.28 -8.86 -73.91" rotation="7.9 -46.4 0.0"
            >
                <a-camera
                    ref={freeCamRef as any}
                    id="freeCam"
                    active="true"
                    camera-tracker
                    look-controls="pointerLockEnabled: false"
                    wasd-controls="
                        fly: true;
                        acceleration: 500
                    "
                />
            </a-entity>

            {/* GROUND SURFACE CAMERA */}
            <a-entity
                id="surfaceCamRig"
                position="0.00 1.60 -5.20"
                rotation="-1.3 45.7 0.0"
            >
                <a-camera
                    ref={surfaceCamRef as any}
                    id="surfaceCam"
                    active="false"
                    camera-tracker
                    look-controls="pointerLockEnabled: false"
                    wasd-controls="enabled: false"
                />
            </a-entity>

            {/* EARTH SYSTEM */}
            <a-entity
                id="earth-system"
                position="0 0 20"
            >
                {/* EARTH */}
                <a-sphere
                    id="earth"
                    radius="25"
                    src="#earth-texture"
                    material="roughness: 0.8"
                    shadow="cast: true; receive: true"
                    animation="
                        property: rotation;
                        to: 0 360 0;
                        loop: true;
                        dur: 60000;
                        easing: linear;
                    "
                />

                {/* MOON ORBIT */}
                <a-entity
                    id="orbit-rig"
                    animation="
                        property: rotation;
                        to: 0 360 0;
                        loop: true;
                        dur: 21000;
                        easing: linear;
                    "
                >
                    {/* MOON */}
                    <a-entity
                        id="moon"
                        position="0 0 -89"
                        geometry="
                            primitive: sphere;
                            radius: 12;
                        "
                        material="
                            src: url(https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/moon_1024.jpg);
                            roughness: 0.95;
                            metalness: 0.05;
                        "
                        shadow="cast: true; receive: true"
                    />
                </a-entity>
            </a-entity>

            {/* CAMERA SWITCH UI — bottom-left */}
            <div className="pointer-events-none fixed bottom-4 left-4 z-40">
                <div className="pointer-events-auto">
                    <button
                        type="button"
                        onClick={() =>
                            setFreeCamActive((value) => !value)
                        }
                        className="
                            rounded-full
                            border
                            border-white/15
                            bg-violet-500/90
                            px-4
                            py-2
                            text-sm
                            font-semibold
                            text-white
                            shadow-lg
                            shadow-violet-950/30
                            transition
                            hover:bg-violet-400
                        "
                    >
                        {freeCamActive
                            ? 'Ground Surface POV'
                            : 'Free Fly POV'}
                    </button>
                </div>
            </div>

            {/* {isDevMode ? <CameraPosDevTool /> : null} */}
        </BaseVRScene>
    );
}