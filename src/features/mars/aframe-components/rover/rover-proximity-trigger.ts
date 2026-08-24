import { RoverContext } from './types';

import {
    initRoverInput,
    removeRoverInput
} from './rover-input';

import {
    flipVisualRover,
    bindWheelNodes,
    freezeAnimationAtLastFrame
} from './rover-visuals';

import {
    getCurrentHeading,
    updateRoverMovement
} from './rover-movement';

import {
    updateTerrain
} from './rover-terrain';

import {
    createDriveCamera,
    updateCamera,
    removeDriveCamera
} from './rover-camera';

import {
    setupUI,
    updateProximity,
    removeRoverUI
} from './rover-ui';

import {
    initRoverAudio,
    startRoverAudio,
    updateRoverAudio,
    removeRoverAudio
} from './rover-audio';


export const registerRoverProximityTrigger = (
    AFRAME: any,
    THREE: any
) => {

    if (
        AFRAME.components[
            'rover-proximity-trigger'
        ]
    ) {
        return;
    }


    AFRAME.registerComponent(
        'rover-proximity-trigger',
        {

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

                turnSpeed: {
                    type: 'number',
                    default: 0.9
                },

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
                },


                // =================================================
                // MOTOR AUDIO
                // =================================================

                motorAudioMaxVolume: {
                    type: 'number',
                    default: 0.65
                },

                motorAudioVolumeSmooth: {
                    type: 'number',
                    default: 10
                },

                motorAudioMinPlaybackRate: {
                    type: 'number',
                    default: 0.85
                },

                motorAudioMaxPlaybackRate: {
                    type: 'number',
                    default: 1.35
                },

                motorAudioPlaybackSmooth: {
                    type: 'number',
                    default: 8
                }
            },


            // =====================================================
            // INIT
            // =====================================================

            init: function (
                this: any
            ) {

                this.THREE = THREE;
                this.AFRAME = AFRAME;


                // =================================================
                // WORLD POSITIONS
                // =================================================

                this.roverPos =
                    new THREE.Vector3();

                this.playerPos =
                    new THREE.Vector3();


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

                this.visualFlipRadians =
                    THREE.MathUtils.degToRad(
                        180
                    );


                // =================================================
                // INPUT
                // =================================================

                initRoverInput(
                    this as RoverContext
                );


                // =================================================
                // TERRAIN RAYCASTER
                // =================================================

                this.raycaster =
                    new THREE.Raycaster();

                this.rayOrigin =
                    new THREE.Vector3();

                this.down =
                    new THREE.Vector3(
                        0,
                        -1,
                        0
                    );

                this.worldUp =
                    new THREE.Vector3(
                        0,
                        1,
                        0
                    );


                // =================================================
                // MOVEMENT VECTORS
                // =================================================

                this.baseForward =
                    new THREE.Vector3(
                        0,
                        0,
                        -1
                    );

                this.forwardVector =
                    new THREE.Vector3();

                this.projectedForward =
                    new THREE.Vector3();


                // =================================================
                // ROVER ORIENTATION
                // =================================================

                this.roverUp =
                    new THREE.Vector3();

                this.roverRight =
                    new THREE.Vector3();

                this.roverLocalZ =
                    new THREE.Vector3();

                this.rotationMatrix =
                    new THREE.Matrix4();

                this.targetQuaternion =
                    new THREE.Quaternion();


                // =================================================
                // CAMERA HELPERS
                // =================================================

                this.cameraDesired =
                    new THREE.Vector3();

                this.cameraLookTarget =
                    new THREE.Vector3();

                this.cameraWorldPosition =
                    new THREE.Vector3();

                this.cameraLookMatrix =
                    new THREE.Matrix4();

                this.cameraTargetQuaternion =
                    new THREE.Quaternion();


                // =================================================
                // AUDIO
                // =================================================

                initRoverAudio(
                    this as RoverContext
                );


                // =================================================
                // UI
                // =================================================

                if (
                    this.el.sceneEl.hasLoaded
                ) {
                    this.setupUI();
                } else {
                    this.el.sceneEl.addEventListener(
                        'loaded',
                        () => this.setupUI()
                    );
                }
            },


            // =====================================================
            // REMOVE
            // =====================================================

            remove: function (
                this: any
            ) {

                removeRoverInput(
                    this as RoverContext
                );

                removeRoverUI(
                    this as RoverContext
                );

                removeDriveCamera(
                    this as RoverContext
                );

                removeRoverAudio(
                    this as RoverContext
                );


                if (this.animationMixer) {
                    this.animationMixer.stopAllAction();
                    this.animationMixer = null;
                }


                window.dispatchEvent(
                    new CustomEvent(
                        'rover-mode-change',
                        {
                            detail: {
                                isDriving: false
                            }
                        }
                    )
                );
            },


            // =====================================================
            // ENTER ROVER MODE
            // =====================================================

            enterRoverMode: function (
                this: any
            ) {

                if (this.isDriving) {
                    return;
                }


                this.isNear = false;
                this.isDriving = true;


                // =================================================
                // REMOVE UI
                // =================================================

                removeRoverUI(
                    this as RoverContext
                );


                // =================================================
                // STOP NORMAL MOVEMENT
                // =================================================

                this.el.removeAttribute(
                    'movement-controls'
                );

                this.el.removeAttribute(
                    'rover-snapper'
                );


                // =================================================
                // FREEZE ANIMATION
                // =================================================

                freezeAnimationAtLastFrame(
                    this as RoverContext
                );


                // =================================================
                // FLIP VISUAL
                // =================================================

                flipVisualRover(
                    this as RoverContext
                );


                if (
                    !this.visualFlipApplied
                ) {

                    this.el.addEventListener(
                        'model-loaded',
                        () => {
                            flipVisualRover(
                                this as RoverContext
                            );
                        },
                        {
                            once: true
                        }
                    );
                }


                // =================================================
                // INITIAL HEADING
                // =================================================

                getCurrentHeading(
                    this as RoverContext
                );


                // =================================================
                // RESET SPEED
                // =================================================

                this.currentSpeed = 0;


                // =================================================
                // WHEELS
                // =================================================

                bindWheelNodes(
                    this as RoverContext
                );


                // =================================================
                // CAMERA
                // =================================================

                createDriveCamera(
                    this as RoverContext
                );


                // =================================================
                // TERRAIN
                // =================================================

                updateTerrain(
                    this as RoverContext
                );


                // =================================================
                // EVENT
                // =================================================

                this.el.emit(
                    'enter-rover-mode',
                    {
                        roverEl: this.el
                    },
                    true
                );


                window.dispatchEvent(
                    new CustomEvent(
                        'rover-mode-change',
                        {
                            detail: {
                                isDriving: true
                            }
                        }
                    )
                );
            },


            // =====================================================
            // MOBILE / EXTERNAL AUDIO START
            // =====================================================

            startMotorAudio: function (
                this: any
            ) {
                if (!this.isDriving) {
                    return;
                }

                startRoverAudio(
                    this as RoverContext
                );
            },


            // =====================================================
            // UI
            // =====================================================

            setupUI: function (
                this: any
            ) {
                setupUI(
                    this as RoverContext
                );
            },


            // =====================================================
            // TICK
            // =====================================================

            tick: function (
                this: any,
                time: number,
                dtMs: number
            ) {

                const dt =
                    Math.min(
                        dtMs / 1000,
                        0.05
                    );


                if (this.isDriving) {

                    // =============================================
                    // MOVEMENT
                    // =============================================

                    updateRoverMovement(
                        this as RoverContext,
                        dt
                    );


                    // =============================================
                    // TERRAIN
                    // =============================================

                    updateTerrain(
                        this as RoverContext
                    );


                    // =============================================
                    // CAMERA
                    // =============================================

                    updateCamera(
                        this as RoverContext,
                        dt
                    );


                    // =============================================
                    // AUDIO
                    // =============================================

                    updateRoverAudio(
                        this as RoverContext,
                        dt
                    );

                } else {

                    updateProximity(
                        this as RoverContext
                    );
                }
            }
        }
    );
};