'use client';

import { useEffect, useRef } from 'react';

export function useAFrameComponents(
    aframeLoaded: boolean,
    onProgress?: (progress: number, item: string) => void,
    onComplete?: () => void
) {
    const onProgressRef = useRef(onProgress);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onProgressRef.current = onProgress;
        onCompleteRef.current = onComplete;
    });

    useEffect(() => {
        if (!aframeLoaded || typeof window === 'undefined' || !window.AFRAME) return;

        const AFRAME = window.AFRAME;
        const THREE = window.THREE;

        if (THREE && THREE.DefaultLoadingManager) {
            THREE.DefaultLoadingManager.onProgress = (url: string, itemsLoaded: number, itemsTotal: number) => {
                const percentage = Math.round((itemsLoaded / itemsTotal) * 100);
                const fileName = url.split('/').pop() || url;
                if (onProgressRef.current) {
                    onProgressRef.current(percentage, fileName);
                }
            };

            THREE.DefaultLoadingManager.onLoad = () => {
                if (onCompleteRef.current) {
                    onCompleteRef.current();
                }
            };
        }

        // 1. debug-terrain
        if (!AFRAME.components['debug-terrain']) {
            AFRAME.registerComponent('debug-terrain', {
                init: function () {
                    this.el.addEventListener('model-loaded', () => {
                        const obj = this.el.getObject3D('mesh');
                        if (obj) {
                            obj.traverse((node: any) => {
                                if (node.isMesh) {
                                    node.frustumCulled = false;
                                    if (node.material) {
                                        node.material.transparent = true;
                                        node.material.opacity = 1.0;
                                        node.material.side = THREE.DoubleSide;
                                        node.material.roughness = 1.0;
                                        node.material.metalness = 0.0;
                                        node.material.needsUpdate = true;
                                    }
                                }
                            });
                        }
                    });
                }
            });
        }

        // 2. terrain-walker (Strict ground floor clamp & high-altitude raycast)
        if (!AFRAME.components['terrain-walker']) {
            AFRAME.registerComponent('terrain-walker', {
                schema: {
                    terrain: { type: 'selector', default: '#terrain' },
                    playerHeight: { type: 'number', default: 30.0 }
                },
                init: function () {
                    this.raycaster = new THREE.Raycaster();
                    this.down = new THREE.Vector3(0, -1, 0);
                    this.origin = new THREE.Vector3();
                },
                tick: function () {
                    if (!this.data.terrain) return;
                    const mesh = this.data.terrain.getObject3D('mesh');
                    if (!mesh) return;

                    const cameraEl = this.el.querySelector('[camera]');
                    if (cameraEl) {
                        cameraEl.object3D.getWorldPosition(this.origin);
                    } else {
                        this.origin.copy(this.el.object3D.position);
                    }

                    this.origin.y += 5000; // Clears 50x scaled mountain peaks

                    this.raycaster.set(this.origin, this.down);
                    const intersects = this.raycaster.intersectObject(mesh, true);

                    if (intersects.length > 0) {
                        const groundY = intersects[0].point.y;
                        const targetWorldY = groundY + this.data.playerHeight;

                        const cameraOffsetY = cameraEl ? cameraEl.object3D.position.y : 0;
                        // Strictly lock height to exact target, no smoothing
                        this.el.object3D.position.y = targetWorldY - cameraOffsetY;
                    }
                }
            });
        }

        // 3. rover-snapper
        if (!AFRAME.components['rover-snapper']) {
            AFRAME.registerComponent('rover-snapper', {
                schema: {
                    terrain: { type: 'selector', default: '#terrain' },
                    heightOffset: { type: 'number', default: 0.2 }
                },
                init: function () {
                    this.raycaster = new THREE.Raycaster();
                    this.down = new THREE.Vector3(0, -1, 0);
                    this.origin = new THREE.Vector3();
                    this.upVector = new THREE.Vector3(0, 1, 0);
                    this.initialYaw = THREE.MathUtils.degToRad(this.el.getAttribute('rotation')?.y || 0);
                },
                tick: function () {
                    if (!this.data.terrain) return;
                    const mesh = this.data.terrain.getObject3D('mesh');
                    if (!mesh) return;

                    this.origin.copy(this.el.object3D.position);
                    this.origin.y += 5000;

                    this.raycaster.set(this.origin, this.down);
                    const intersects = this.raycaster.intersectObject(mesh, true);

                    if (intersects.length > 0) {
                        const hit = intersects[0];
                        this.el.object3D.position.y = hit.point.y + this.data.heightOffset;

                        if (hit.face) {
                            const normalMatrix = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld);
                            const worldNormal = hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();
                            const yawQuat = new THREE.Quaternion().setFromAxisAngle(this.upVector, this.initialYaw);
                            const tiltQuat = new THREE.Quaternion().setFromUnitVectors(this.upVector, worldNormal);
                            tiltQuat.multiply(yawQuat);
                            this.el.object3D.quaternion.copy(tiltQuat);
                        }
                    }
                }
            });
        }

        // 4. animation-delay-loop
        if (!AFRAME.components['animation-delay-loop']) {
            AFRAME.registerComponent('animation-delay-loop', {
                schema: {
                    delay: { type: 'number', default: 60000 }
                },
                init: function () {
                    this.el.addEventListener('animation-finished', () => {
                        setTimeout(() => {
                            const mixerComponent = this.el.components['animation-mixer'];
                            if (mixerComponent && mixerComponent.activeActions) {
                                mixerComponent.activeActions.forEach((action: any) => {
                                    action.reset();
                                    action.play();
                                });
                            }
                        }, this.data.delay);
                    });
                }
            });
        }
    }, [aframeLoaded]);
}