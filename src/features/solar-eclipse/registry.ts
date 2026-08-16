export const registerSolarEclipseComponents = (AFRAME: any, THREE: any) => {
    if (!AFRAME || !THREE) return;
    if (AFRAME.components['eclipse-studio']) return;

    AFRAME.registerComponent('eclipse-studio', {
        schema: {
            moon: { type: 'selector' },
            sun: { type: 'selector' },
            flare: { type: 'selector' },
        },
        tick: function () {
            const moon = this.data.moon;
            const sun = this.data.sun;
            if (!moon || !sun) return;

            const moonPos = new THREE.Vector3();
            const sunPos = new THREE.Vector3();
            moon.object3D.getWorldPosition(moonPos);
            sun.object3D.getWorldPosition(sunPos);

            const alignDistX = Math.abs(moonPos.x - sunPos.x);
            const isAligned = alignDistX < 50.0 && moonPos.z < 0;
            const sceneRoot = this.el.sceneEl;

            if (sceneRoot) {
                if (typeof window !== 'undefined' && (window as any).freeCamActive) {
                    sceneRoot.setAttribute('background', 'color', '#0b0f18');
                } else {
                    const factor = isAligned ? Math.min(Math.max(alignDistX / 50.0, 0.0), 1.0) : 1.0;
                    const r = Math.floor(factor * 28);
                    const g = Math.floor(factor * 34);
                    const b = Math.floor(factor * 52);
                    sceneRoot.setAttribute('background', 'color', `rgb(${r}, ${g}, ${b})`);
                }
            }

            if (this.data.flare) {
                let flareOpacity = 0.0;
                if (isAligned && alignDistX > 2.0 && alignDistX < 18.0) {
                    flareOpacity = (1.0 - Math.abs(alignDistX - 10.0) / 8.0) * 0.95;
                }
                this.data.flare.setAttribute('material', 'opacity', Math.max(flareOpacity, 0.0));
            }
        },
    });
};
