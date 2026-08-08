'use client';
import { useState, ReactNode } from 'react';
import Script from 'next/script';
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

    const { logs, isFullyLoaded } = useAFrameLoader(aframeLoaded, modelSteps, onAFrameLoad);
    const scriptsReady = aframeLoaded && extrasLoaded;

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