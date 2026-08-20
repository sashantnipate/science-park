'use client';
import { useEffect, useState } from 'react';

export type ModelStepInput = {
    id: string;
    label: string;
};

export type LoadingLog = {
    id: string;
    text: string;
    status: 'pending' | 'loading' | 'done' | 'error';
};

export function useAFrameLoader(
    aframeLoaded: boolean,
    customModelSteps?: ModelStepInput[],
    onAFrameLoad?: (AFRAME: any, THREE: any) => void
) {
    const [isFullyLoaded, setIsFullyLoaded] = useState(false);

    // Initialize state with the first step in 'loading' status
    const [logs, setLogs] = useState<LoadingLog[]>(() => {
        if (customModelSteps && customModelSteps.length > 0) {
            return customModelSteps.map((step, index) => ({
                id: step.id,
                text: step.label,
                status: index === 0 ? 'loading' : 'pending',
            }));
        }
        return [{ id: 'init', text: 'Initializing VR Environment', status: 'loading' }];
    });

    useEffect(() => {
        if (!aframeLoaded || typeof window === 'undefined') return;

        const AFRAME = (window as any).AFRAME;
        const THREE = (window as any).THREE;

        if (AFRAME) {
            // Monkey-patch registerComponent to prevent duplicate registration runtime crashes during Fast Refresh
            if (!AFRAME.originalRegisterComponent) {
                AFRAME.originalRegisterComponent = AFRAME.registerComponent;
                AFRAME.registerComponent = function (name: string, definition: any) {
                    if (AFRAME.components && AFRAME.components[name]) {
                        console.warn(
                            `[A-Frame] Component "${name}" is already registered. Skipping duplicate registration.`
                        );
                        return AFRAME.components[name];
                    }
                    return AFRAME.originalRegisterComponent.call(this, name, definition);
                };
            }
        }

        if (AFRAME && THREE && onAFrameLoad) {
            onAFrameLoad(AFRAME, THREE);
        }

        // STEP DELAY CONFIGURATION (in milliseconds)
        // 2500ms = 2.5 seconds per loading step
        const STEP_DELAY_MS = 2500;

        const interval = setInterval(() => {
            setLogs((prev) => {
                const activeIndex = prev.findIndex((item) => item.status === 'loading');

                // If all steps are complete, stop the interval and dismiss the loading screen after a short delay
                if (activeIndex === -1) {
                    const allDone = prev.every((item) => item.status === 'done');
                    if (allDone) {
                        clearInterval(interval);
                        setTimeout(() => setIsFullyLoaded(true), 1000);
                    }
                    return prev;
                }

                // Advance the current active step to 'done' and set the next pending step to 'loading'
                return prev.map((item, index) => {
                    if (index === activeIndex) return { ...item, status: 'done' };
                    if (index === activeIndex + 1) return { ...item, status: 'loading' };
                    return item;
                });
            });
        }, STEP_DELAY_MS);

        return () => clearInterval(interval);
    }, [aframeLoaded, onAFrameLoad]);

    return { logs, isFullyLoaded };
}