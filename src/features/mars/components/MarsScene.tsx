'use client';

import { useState, useCallback } from 'react';
import Script from 'next/script';
import { getModelUrl } from '@/lib/asset-resolver';
import { useAFrameComponents } from '../hooks/useAFrameComponents';

export default function MarsScene() {
    const [aframeLoaded, setAframeLoaded] = useState(false);
    const [extrasLoaded, setExtrasLoaded] = useState(false);

    const [progress, setProgress] = useState(0);
    const [currentItem, setCurrentItem] = useState('Initializing WebGL...');
    const [isFullyLoaded, setIsFullyLoaded] = useState(false);

    const handleProgress = useCallback((pct: number, item: string) => {
        setProgress(pct);
        setCurrentItem(item);
    }, []);

    const handleComplete = useCallback(() => {
        setProgress(100);
        setIsFullyLoaded(true);
    }, []);

    useAFrameComponents(aframeLoaded, handleProgress, handleComplete);

    return (
        <>
            <Script
                src="https://aframe.io/releases/1.7.1/aframe.min.js"
                strategy="afterInteractive"
                onLoad={() => setAframeLoaded(true)}
            />

            {aframeLoaded && (
                <Script
                    src="https://cdn.jsdelivr.net/gh/c-frame/aframe-extras@7.2.0/dist/aframe-extras.min.js"
                    strategy="afterInteractive"
                    onLoad={() => setExtrasLoaded(true)}
                />
            )}

            {!isFullyLoaded && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 p-6 text-white font-mono">
                    <div className="w-full max-w-md space-y-4">
                        <div className="flex justify-between text-xs tracking-wider text-zinc-400 uppercase">
                            <span>Mars Environment Loading</span>
                            <span>{progress}%</span>
                        </div>

                        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                            <div
                                className="h-full bg-red-600 transition-all duration-300 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                        <div className="truncate text-center text-xs text-zinc-500">
                            Fetching: <span className="text-zinc-300">{currentItem}</span>
                        </div>
                    </div>
                </div>
            )}

            {aframeLoaded && extrasLoaded && (
                <a-scene
                    fog="type: exponential; color: #c19a79; density: 0.0015"
                    renderer="colorManagement: true; antialias: true"
                >
                    <a-assets timeout="120000">
                        <img id="marsSkyTex" src={getModelUrl('mars-sky.png')} alt="Mars Sky" />
                    </a-assets>

                    <a-sky src="#marsSkyTex" rotation="0 0 0"></a-sky>

                    <a-entity light="type: ambient; intensity: 1.2; color: #ffebd1"></a-entity>
                    <a-entity
                        light="type: directional; intensity: 2.5; color: #ffe3b3; castShadow: true"
                        position="20 40 10"
                    ></a-entity>

                    <a-plane
                        color="#b88a66"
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
                    <a-entity
                        id="rig"
                        position="-44.99 100 -180.00"
                        movement-controls="speed: 1.5; fly: false;"
                        terrain-walker="terrain: #terrain; playerHeight: 30.0"
                    >
                        <a-entity
                            camera="near: 0.1; far: 50000"
                            look-controls=""
                        >
                            <a-entity position="0 0 -1">
                                <a-ring
                                    radius-inner="0.015"
                                    radius-outer="0.02"
                                    color="#ffffff"
                                    material="shader: flat; opacity: 0.8"
                                ></a-ring>
                            </a-entity>
                        </a-entity>
                    </a-entity>
                </a-scene>
            )}
        </>
    );
}