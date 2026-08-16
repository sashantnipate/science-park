'use client';
import { useState, useEffect, ReactNode } from 'react';
import VRLoadingScreen from './VRLoadingScreen';
import { useAFrameLoader, ModelStepInput } from '../hooks/useAFrameLoader';

interface BaseVRSceneProps {
    children: ReactNode;
    title?: string;
    modelSteps?: ModelStepInput[];
    backgroundColor?: string;
    fogConfig?: string | false;
    rendererConfig?: string;
    embedded?: boolean;
    arMode?: boolean;
    onAFrameLoad?: (AFRAME: any, THREE: any) => void;
    backgroundImage?: string;
}

export default function BaseVRScene({
    children,
    modelSteps,
    backgroundColor = '#000000',
    fogConfig = false,
    rendererConfig = 'colorManagement: true; antialias: true',
    embedded = false,
    arMode = false,
    onAFrameLoad,
    backgroundImage
}: BaseVRSceneProps) {
    const [aframeLoaded, setAframeLoaded] = useState(false);
    const [extrasLoaded, setExtrasLoaded] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Dynamically import aframe from npm (client-side only)
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore – aframe ships no TS types
        import('aframe').then(() => {
            setAframeLoaded(true);
        });
    }, []);

    useEffect(() => {
        if (!aframeLoaded) return;

        // Load aframe-extras only after aframe is ready
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore – aframe-extras ships no TS types
        import('aframe-extras').then(() => {
            setExtrasLoaded(true);
        });
    }, [aframeLoaded]);

    const { logs, isFullyLoaded } = useAFrameLoader(aframeLoaded, modelSteps, onAFrameLoad);
    const scriptsReady = aframeLoaded && extrasLoaded;

    return (
        <>
            {!isFullyLoaded && (
                <VRLoadingScreen logs={logs} backgroundImage={backgroundImage} />
            )}

            {scriptsReady && (
                <a-scene
                    embedded={embedded ? true : undefined}
                    renderer={rendererConfig}
                    {...(fogConfig ? { fog: fogConfig } : {})}
                    {...(arMode ? { 'webxr': 'optionalVR: true; referenceSpaceType: local' } : {})}
                    background={arMode ? undefined : `color: ${backgroundColor}`}
                >
                    {children}
                </a-scene>
            )}
        </>
    );
}