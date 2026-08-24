import { RoverContext } from './types';
import { initRoverInput, removeRoverInput } from './rover-input';
import {
    flipVisualRover,
    bindWheelNodes,
    freezeAnimationAtLastFrame
} from './rover-visuals';
import {
    getCurrentHeading,
    updateRoverMovement
} from './rover-movement';
import { updateTerrain } from './rover-terrain';
import {
    createDriveCamera,
    updateCamera,
    removeDriveCamera
} from './rover-camera';
import { setupUI, updateProximity, removeRoverUI } from './rover-ui';

export const registerRoverProximityTrigger = (AFRAME: any, THREE: any) => {
    if (AFRAME.components['rover-proximity-trigger']) {
        return;
    }

    AFRAME.registerComponent('rover-proximity-trigger', {
        schema: {
            // =================================================
            // PROXIMITY
            // =================================================
            triggerDistance: {
                type: 'number',
                default: 50
            },
            holdDuration: {
                type: 'number',
                default: 2000
            },

            // =================================================
            // TERRAIN
            // =================================================
            terrain: {
                type: 'selector',
                default: '#terrain'
            },
            heightOffset: {
                type: 'number',
                default: 0.2
            },
            uiHeightOffset: {
                type: 'number',
                default: 4
            },

            // =================================================
            // MOVEMENT
            // =================================================
            maxSpeed: {
                type: 'number',
                default: 12
            },
            reverseSpeed: {
                type: 'number',
                default: 7
            },
            acceleration: {
                type: 'number',
                default: 18
            },
            reverseAcceleration: {
                type: 'number',
                default: 12
            },
            deceleration: {
                type: 'number',
                default: 20
            },
            /*
             * Radians per second.
             */
            turnSpeed: {
                type: 'number',
                default: 0.9
            },
            /*
             * Curiosity model front = local -Z.
             *
             * -1 = front is -Z
             * +1 = front is +Z
             */
            forwardSign: {
                type: 'number',
                default: -1
            },

            // =================================================
            // CAMERA
            // =================================================
            cameraDistance: {
                type: 'number',
                default: 32
            },
            cameraHeight: {
                type: 'number',
                default: 14
            },
            cameraLookHeight: {
                type: 'number',
                default: 5
            },
            cameraFollowSpeed: {
                type: 'number',
                default: 5
            },
            cameraLookSpeed: {
                type: 'number',
                default: 7
            },

            // =================================================
            // WHEELS
            // =================================================
            wheelRadius: {
                type: 'number',
                default: 0.8
            }
        },

        init: function (this: any) {
            this.THREE = THREE;
            this.AFRAME = AFRAME;

            // =================================================
            // WORLD POSITIONS
            // =================================================
            this.roverPos = new THREE.Vector3();
            this.playerPos = new THREE.Vector3();

            // =================================================
            // STATE
            // =================================================
            this.isNear = false;
            this.isDriving = false;
            this.holdTimer = null;
            this.uiEntity = null;

            // =================================================
            // CAMERA
            // =================================================
            this.camRigEl = null;
            this.driveCamEl = null;

            // =================================================
            // MOVEMENT
            // =================================================
            this.currentSpeed = 0;
            /*
             * Horizontal rover heading.
             */
            this.headingYaw = 0;

            // =================================================
            // ANIMATION
            // =================================================
            this.animationMixer = null;
            this.animationActions = [];

            // =================================================
            // WHEELS
            // =================================================
            this.wheels = [];

            // =================================================
            // VISUAL ROVER FLIP
            // =================================================
            this.visualFlipApplied = false;
            this.visualFlipRadians = THREE.MathUtils.degToRad(180);

            // =================================================
            // INPUT
            // =================================================
            initRoverInput(this as RoverContext);

            // =================================================
            // TERRAIN RAYCASTER
            // =================================================
            this.raycaster = new THREE.Raycaster();
            this.rayOrigin = new THREE.Vector3();
            this.down = new THREE.Vector3(0, -1, 0);
            this.worldUp = new THREE.Vector3(0, 1, 0);

            // =================================================
            // MOVEMENT VECTORS
            // =================================================
            this.baseForward = new THREE.Vector3(0, 0, -1);
            this.forwardVector = new THREE.Vector3();
            this.projectedForward = new THREE.Vector3();

            // =================================================
            // ROVER ORIENTATION
            // =================================================
            this.roverUp = new THREE.Vector3();
            this.roverRight = new THREE.Vector3();
            this.roverLocalZ = new THREE.Vector3();
            this.rotationMatrix = new THREE.Matrix4();
            this.targetQuaternion = new THREE.Quaternion();

            // =================================================
            // CAMERA HELPERS
            // =================================================
            this.cameraDesired = new THREE.Vector3();
            this.cameraLookTarget = new THREE.Vector3();
            this.cameraWorldPosition = new THREE.Vector3();
            this.cameraLookMatrix = new THREE.Matrix4();
            this.cameraTargetQuaternion = new THREE.Quaternion();

            // =================================================
            // UI
            // =================================================
            if (this.el.sceneEl.hasLoaded) {
                this.setupUI();
            } else {
                this.el.sceneEl.addEventListener('loaded', () => this.setupUI());
            }
        },

        remove: function (this: any) {
            removeRoverInput(this as RoverContext);
            removeRoverUI(this as RoverContext);
            removeDriveCamera(this as RoverContext);

            if (this.animationMixer) {
                this.animationMixer.stopAllAction();
                this.animationMixer = null;
            }

            window.dispatchEvent(
                new CustomEvent('rover-mode-change', {
                    detail: { isDriving: false }
                })
            );
        },

        enterRoverMode: function (this: any) {
            if (this.isDriving) {
                return;
            }

            this.isNear = false;
            this.isDriving = true;

            /*
             * Remove enter button.
             */
            removeRoverUI(this as RoverContext);

            /*
             * Stop normal A-Frame movement.
             */
            this.el.removeAttribute('movement-controls');

            /*
             * This component now controls
             * rover terrain/orientation.
             */
            this.el.removeAttribute('rover-snapper');

            /*
             * Freeze animation on LAST FRAME.
             */
            freezeAnimationAtLastFrame(this as RoverContext);

            /*
             * Flip the visual rover 180°.
             */
            flipVisualRover(this as RoverContext);

            /*
             * If model wasn't ready yet, flip it as
             * soon as it finishes loading.
             */
            if (!this.visualFlipApplied) {
                this.el.addEventListener(
                    'model-loaded',
                    () => {
                        flipVisualRover(this as RoverContext);
                    },
                    { once: true }
                );
            }

            /*
             * Get initial heading.
             */
            getCurrentHeading(this as RoverContext);

            /*
             * Stop immediately.
             */
            this.currentSpeed = 0;

            /*
             * Find wheels.
             */
            bindWheelNodes(this as RoverContext);

            /*
             * Create rear chase camera.
             */
            createDriveCamera(this as RoverContext);

            /*
             * Snap rover to terrain.
             */
            updateTerrain(this as RoverContext);

            this.el.emit(
                'enter-rover-mode',
                {
                    roverEl: this.el
                },
                true
            );

            window.dispatchEvent(
                new CustomEvent('rover-mode-change', {
                    detail: { isDriving: true }
                })
            );
        },

        setupUI: function (this: any) {
            setupUI(this as RoverContext);
        },

        tick: function (this: any, time: number, dtMs: number) {
            const dt = Math.min(dtMs / 1000, 0.05);

            if (this.isDriving) {
                updateRoverMovement(this as RoverContext, dt);
                updateTerrain(this as RoverContext);
                updateCamera(this as RoverContext, dt);
            } else {
                updateProximity(this as RoverContext);
            }
        }
    });
};
