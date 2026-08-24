'use client';

import { useState, useEffect } from 'react';

import { getModelUrl } from '@/lib/asset-resolver';
import BaseVRScene from '@/features/vr/components/BaseVRScene';
import MarsPlayerRig from './MarsPlayerRig';
import { registerMarsComponents } from '../registry';

import {
    Icon,
    PanelLeftRightDashed
} from 'lucide-react';

import {
    steeringWheel
} from '@lucide/lab';


export default function MarsScene() {

    const [isDriving, setIsDriving] =
        useState(false);

    const [activeSteer, setActiveSteer] =
        useState<
            'left' |
            'right' |
            null
        >(null);


    useEffect(() => {

        const handleRoverMode = (
            e: Event
        ) => {

            const customEvent =
                e as CustomEvent;

            setIsDriving(
                !!customEvent.detail?.isDriving
            );

            if (
                !customEvent.detail?.isDriving
            ) {
                setActiveSteer(null);
            }
        };


        window.addEventListener(
            'rover-mode-change',
            handleRoverMode
        );


        return () => {

            window.removeEventListener(
                'rover-mode-change',
                handleRoverMode
            );

        };

    }, []);


    const setRoverKey = (
        key:
            | 'w'
            | 's'
            | 'a'
            | 'd',
        pressed: boolean
    ) => {

        const roverEl =
            document.querySelector(
                '#rover'
            );

        const trigger =
            (roverEl as any)
                ?.components?.[
                    'rover-proximity-trigger'
                ];


        if (
            trigger &&
            trigger.keys
        ) {

            trigger.keys[key] =
                pressed;


            /*
             * IMPORTANT:
             *
             * Start the audio DIRECTLY from
             * the user's touch/mouse interaction.
             *
             * This avoids browser autoplay blocking.
             */
            if (
                pressed &&
                trigger.isDriving &&
                trigger.startMotorAudio
            ) {
                trigger.startMotorAudio();
            }
        }


        // =====================================================
        // STEERING UI
        // =====================================================

        if (key === 'a') {

            if (pressed) {

                setActiveSteer(
                    'left'
                );

            } else {

                setActiveSteer(
                    (prev) =>
                        prev === 'left'
                            ? null
                            : prev
                );
            }

        } else if (key === 'd') {

            if (pressed) {

                setActiveSteer(
                    'right'
                );

            } else {

                setActiveSteer(
                    (prev) =>
                        prev === 'right'
                            ? null
                            : prev
                );
            }
        }
    };


    return (
        <>
            <BaseVRScene
                onAFrameLoad={
                    registerMarsComponents
                }

                backgroundImage={getModelUrl(
                    'mars/mars-env-loading-image.png'
                )}

                fogConfig="
                    type: linear;
                    color: #d64622ff;
                    near: 200;
                    far: 1500;
                "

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

                    {/* =================================================
                        SKY
                    ================================================= */}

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
                    shadow="
                        cast: false;
                        receive: true;
                    "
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

                    rover-snapper="
                        terrain: #terrain;
                        heightOffset: 0.2;
                    "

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

                        forwardSign: -1;

                        wheelRadius: 0.8;

                        cameraDistance: 32;
                        cameraHeight: 25;
                        cameraLookHeight: 8;

                        cameraFollowSpeed: 5;
                        cameraLookSpeed: 7;

                        motorAudioMaxVolume: 0.65;
                        motorAudioVolumeSmooth: 10;

                        motorAudioMinPlaybackRate: 0.85;
                        motorAudioMaxPlaybackRate: 1.35;

                        motorAudioPlaybackSmooth: 8;
                    "

                    animation-mixer="
                        clip: *;
                        loop: once;
                        clampWhenFinished: true;
                        timeScale: 1;
                    "

                    position="-23.62 1.33 97.89"

                    rotation="-25.0 -29.5 0.0"

                    scale="6 6 6"
                />


                {/* =================================================
                    PLAYER RIG
                ================================================= */}

                <MarsPlayerRig
                    position="
                        -30.07
                        -3.57
                        136.21
                    "

                    rotation="0 0 0"

                    terrainId="terrain"

                    playerHeight={13.0}

                    enableDevTool={false}
                />

            </BaseVRScene>


            {/* =====================================================
                MOBILE ROVER CONTROLS
            ===================================================== */}

            {isDriving && (

                <div
                    className="
                        fixed
                        inset-x-0
                        bottom-6
                        z-[9999]
                        flex
                        items-center
                        justify-between
                        pointer-events-none
                        px-6
                        select-none
                        font-sans
                    "
                >

                    {/* ===========================================
                        BRAKE / REVERSE
                    =========================================== */}

                    <div
                        className="
                            flex
                            flex-col
                            items-center
                        "
                    >

                        <button
                            onTouchStart={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    's',
                                    true
                                );
                            }}

                            onTouchEnd={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    's',
                                    false
                                );
                            }}

                            onTouchCancel={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    's',
                                    false
                                );
                            }}

                            onMouseDown={() =>
                                setRoverKey(
                                    's',
                                    true
                                )
                            }

                            onMouseUp={() =>
                                setRoverKey(
                                    's',
                                    false
                                )
                            }

                            onMouseLeave={() =>
                                setRoverKey(
                                    's',
                                    false
                                )
                            }

                            className="
                                w-20
                                h-20
                                pointer-events-auto
                                flex
                                flex-col
                                items-center
                                justify-center
                                bg-red-600/30
                                active:bg-red-600/80
                                hover:bg-red-600/40
                                border-2
                                border-red-500/30
                                rounded-2xl
                                shadow-lg
                                transition-all
                                active:scale-95
                                duration-100
                            "
                        >

                            <PanelLeftRightDashed
                                className="
                                    w-8
                                    h-8
                                    text-red-100
                                    rotate-180
                                    mb-1
                                "
                            />

                            <span
                                className="
                                    text-[10px]
                                    font-bold
                                    tracking-wider
                                    text-red-100
                                "
                            >
                                BRAKE
                            </span>

                        </button>

                    </div>


                    {/* ===========================================
                        STEERING
                    =========================================== */}

                    <div
                        className="
                            flex
                            items-center
                            bg-black/60
                            border
                            border-white/10
                            backdrop-blur-md
                            px-4
                            py-3
                            rounded-full
                            shadow-2xl
                            pointer-events-auto
                            gap-3
                        "
                    >

                        <button
                            onTouchStart={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'a',
                                    true
                                );
                            }}

                            onTouchEnd={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'a',
                                    false
                                );
                            }}

                            onTouchCancel={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'a',
                                    false
                                );
                            }}

                            onMouseDown={() =>
                                setRoverKey(
                                    'a',
                                    true
                                )
                            }

                            onMouseUp={() =>
                                setRoverKey(
                                    'a',
                                    false
                                )
                            }

                            onMouseLeave={() =>
                                setRoverKey(
                                    'a',
                                    false
                                )
                            }

                            className="
                                w-12
                                h-12
                                flex
                                items-center
                                justify-center
                                bg-white/10
                                active:bg-orange-500/50
                                hover:bg-white/15
                                rounded-full
                                border
                                border-white/10
                                text-white
                                transition-all
                                active:scale-90
                            "
                        >
                            ◀
                        </button>


                        <div
                            className="
                                flex
                                flex-col
                                items-center
                                justify-center
                                p-1
                            "
                        >

                            <Icon
                                iconNode={steeringWheel}
                                className={`
                                    w-14
                                    h-14
                                    text-orange-400
                                    transition-transform
                                    duration-200

                                    ${
                                        activeSteer === 'left'
                                            ? 'rotate-[-45deg] scale-110'
                                            : activeSteer === 'right'
                                                ? 'rotate-[45deg] scale-110'
                                                : 'rotate-0'
                                    }
                                `}
                            />

                        </div>


                        <button
                            onTouchStart={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'd',
                                    true
                                );
                            }}

                            onTouchEnd={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'd',
                                    false
                                );
                            }}

                            onTouchCancel={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'd',
                                    false
                                );
                            }}

                            onMouseDown={() =>
                                setRoverKey(
                                    'd',
                                    true
                                )
                            }

                            onMouseUp={() =>
                                setRoverKey(
                                    'd',
                                    false
                                )
                            }

                            onMouseLeave={() =>
                                setRoverKey(
                                    'd',
                                    false
                                )
                            }

                            className="
                                w-12
                                h-12
                                flex
                                items-center
                                justify-center
                                bg-white/10
                                active:bg-orange-500/50
                                hover:bg-white/15
                                rounded-full
                                border
                                border-white/10
                                text-white
                                transition-all
                                active:scale-90
                            "
                        >
                            ▶
                        </button>

                    </div>


                    {/* ===========================================
                        DRIVE / ACCELERATE
                    =========================================== */}

                    <div
                        className="
                            flex
                            flex-col
                            items-center
                        "
                    >

                        <button
                            onTouchStart={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'w',
                                    true
                                );
                            }}

                            onTouchEnd={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'w',
                                    false
                                );
                            }}

                            onTouchCancel={(e) => {
                                e.preventDefault();

                                setRoverKey(
                                    'w',
                                    false
                                );
                            }}

                            onMouseDown={() =>
                                setRoverKey(
                                    'w',
                                    true
                                )
                            }

                            onMouseUp={() =>
                                setRoverKey(
                                    'w',
                                    false
                                )
                            }

                            onMouseLeave={() =>
                                setRoverKey(
                                    'w',
                                    false
                                )
                            }

                            className="
                                w-20
                                h-20
                                pointer-events-auto
                                flex
                                flex-col
                                items-center
                                justify-center
                                bg-emerald-600/30
                                active:bg-emerald-600/80
                                hover:bg-emerald-600/40
                                border-2
                                border-emerald-500/30
                                rounded-2xl
                                shadow-lg
                                transition-all
                                active:scale-95
                                duration-100
                            "
                        >

                            <PanelLeftRightDashed
                                className="
                                    w-8
                                    h-8
                                    text-emerald-100
                                    mb-1
                                "
                            />

                            <span
                                className="
                                    text-[10px]
                                    font-bold
                                    tracking-wider
                                    text-emerald-100
                                "
                            >
                                DRIVE
                            </span>

                        </button>

                    </div>

                </div>
            )}

        </>
    );
}