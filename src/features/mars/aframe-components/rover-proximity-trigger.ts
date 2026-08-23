export const registerRoverProximityTrigger = (
    AFRAME: any,
    THREE: any
) => {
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

            /*
             * We flip ONLY the GLB model by 180°.
             *
             * IMPORTANT:
             *
             * We do NOT rotate this.el.object3D.
             *
             * Therefore the existing movement,
             * steering and camera logic stays untouched.
             */
            this.visualFlipApplied = false;

            this.visualFlipRadians =
                THREE.MathUtils.degToRad(180);

            // =================================================
            // INPUT
            // =================================================

            this.keys = {
                w: false,
                s: false,
                a: false,
                d: false
            };

            this.onKeyDown = (event: KeyboardEvent) => {
                const key =
                    event.key.toLowerCase();

                if (
                    key === 'w' ||
                    key === 'arrowup'
                ) {
                    this.keys.w = true;
                }

                if (
                    key === 's' ||
                    key === 'arrowdown'
                ) {
                    this.keys.s = true;
                }

                if (
                    key === 'a' ||
                    key === 'arrowleft'
                ) {
                    this.keys.a = true;
                }

                if (
                    key === 'd' ||
                    key === 'arrowright'
                ) {
                    this.keys.d = true;
                }
            };

            this.onKeyUp = (event: KeyboardEvent) => {
                const key =
                    event.key.toLowerCase();

                if (
                    key === 'w' ||
                    key === 'arrowup'
                ) {
                    this.keys.w = false;
                }

                if (
                    key === 's' ||
                    key === 'arrowdown'
                ) {
                    this.keys.s = false;
                }

                if (
                    key === 'a' ||
                    key === 'arrowleft'
                ) {
                    this.keys.a = false;
                }

                if (
                    key === 'd' ||
                    key === 'arrowright'
                ) {
                    this.keys.d = false;
                }
            };

            window.addEventListener(
                'keydown',
                this.onKeyDown
            );

            window.addEventListener(
                'keyup',
                this.onKeyUp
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
            // UI
            // =================================================

            if (this.el.sceneEl.hasLoaded) {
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

        remove: function (this: any) {
            window.removeEventListener(
                'keydown',
                this.onKeyDown
            );

            window.removeEventListener(
                'keyup',
                this.onKeyUp
            );

            if (this.holdTimer) {
                clearTimeout(
                    this.holdTimer
                );

                this.holdTimer = null;
            }

            if (this.animationMixer) {
                this.animationMixer.stopAllAction();
                this.animationMixer = null;
            }

            if (
                this.camRigEl &&
                this.camRigEl.parentNode
            ) {
                this.camRigEl.parentNode.removeChild(
                    this.camRigEl
                );
            }

            this.camRigEl = null;
            this.driveCamEl = null;
        },

        // =====================================================
        // FLIP ONLY THE VISUAL ROVER MODEL
        // =====================================================

        flipVisualRover:
            function (this: any) {
                if (this.visualFlipApplied) {
                    return;
                }

                const mesh =
                    this.el.getObject3D('mesh');

                /*
                 * Model may not have loaded yet.
                 */
                if (!mesh) {
                    return false;
                }

                /*
                 * Flip ONLY the model.
                 *
                 * The rover entity itself remains untouched.
                 *
                 * This is intentional so all your current
                 * movement and steering calculations remain
                 * exactly the same.
                 */
                mesh.rotation.y +=
                    this.visualFlipRadians;

                mesh.updateMatrixWorld(true);

                this.visualFlipApplied = true;

                return true;
            },

        // =====================================================
        // WHEEL SEARCH
        // =====================================================

        bindWheelNodes: function (this: any) {
            const mesh =
                this.el.getObject3D('mesh');

            if (!mesh) {
                return;
            }

            this.wheels = [];

            mesh.traverse((node: any) => {
                if (!node.name) {
                    return;
                }

                const name =
                    node.name.toLowerCase();

                if (
                    name.includes('wheel') ||
                    name.includes('tire')
                ) {
                    this.wheels.push(node);
                }
            });
        },

        // =====================================================
        // FREEZE ANIMATION ON LAST FRAME
        // =====================================================

        freezeAnimationAtLastFrame:
            function (this: any) {
                const mesh =
                    this.el.getObject3D('mesh');

                if (!mesh) {
                    return;
                }

                const clips =
                    mesh.animations || [];

                if (
                    !clips ||
                    clips.length === 0
                ) {
                    return;
                }

                /*
                 * Let our mixer take control.
                 */
                this.el.removeAttribute(
                    'animation-mixer'
                );

                if (this.animationMixer) {
                    this.animationMixer.stopAllAction();
                }

                this.animationMixer =
                    new THREE.AnimationMixer(
                        mesh
                    );

                this.animationActions = [];

                clips.forEach((clip: any) => {
                    const action =
                        this.animationMixer.clipAction(
                            clip
                        );

                    action.reset();

                    action.setLoop(
                        THREE.LoopOnce,
                        1
                    );

                    action.clampWhenFinished =
                        true;

                    action.enabled = true;

                    action.play();

                    /*
                     * Go directly to the final
                     * frame of the animation.
                     */
                    action.time =
                        Math.max(
                            clip.duration -
                                0.00001,
                            0
                        );

                    /*
                     * Freeze.
                     */
                    action.paused = true;

                    this.animationActions.push(
                        action
                    );
                });

                /*
                 * Force final pose.
                 */
                this.animationMixer.update(0);
            },

        // =====================================================
        // GET CURRENT HEADING
        // =====================================================

        getCurrentHeading:
            function (this: any) {
                const euler =
                    new THREE.Euler().setFromQuaternion(
                        this.el.object3D.quaternion,
                        'YXZ'
                    );

                this.headingYaw =
                    euler.y;

                this.headingYaw =
                    THREE.MathUtils.euclideanModulo(
                        this.headingYaw +
                            Math.PI,
                        Math.PI * 2
                    ) -
                    Math.PI;
            },

        // =====================================================
        // UPDATE FORWARD VECTOR
        // =====================================================

        updateForwardVector:
            function (this: any) {
                /*
                 * Curiosity's visual front.
                 *
                 * With:
                 * forwardSign = -1
                 *
                 * local front = -Z.
                 */
                this.baseForward.set(
                    0,
                    0,
                    this.data.forwardSign
                );

                this.forwardVector.copy(
                    this.baseForward
                );

                /*
                 * Rotate the visual front according
                 * to rover heading.
                 */
                this.forwardVector.applyAxisAngle(
                    this.worldUp,
                    this.headingYaw
                );

                this.forwardVector.normalize();

                return this.forwardVector;
            },

        // =====================================================
        // APPLY ROVER ROTATION
        // =====================================================

        applyRoverRotation:
            function (
                this: any,
                terrainNormal: any
            ) {
                /*
                 * Current horizontal forward.
                 */
                this.updateForwardVector();

                this.projectedForward.copy(
                    this.forwardVector
                );

                /*
                 * Follow terrain slope while
                 * preserving heading.
                 */
                if (terrainNormal) {
                    const normalComponent =
                        terrainNormal.dot(
                            this.projectedForward
                        );

                    this.projectedForward.addScaledVector(
                        terrainNormal,
                        -normalComponent
                    );
                }

                if (
                    this.projectedForward.lengthSq() <
                    0.000001
                ) {
                    this.projectedForward.copy(
                        this.forwardVector
                    );
                }

                this.projectedForward.normalize();

                // Terrain normal
                this.roverUp.copy(
                    terrainNormal ||
                    this.worldUp
                );

                this.roverUp.normalize();

                /*
                 * Local +Z is opposite the
                 * model's visual front.
                 *
                 * For front = -Z,
                 * local +Z points backward.
                 */
                this.roverLocalZ.copy(
                    this.projectedForward
                );

                this.roverLocalZ.multiplyScalar(
                    this.data.forwardSign
                );

                /*
                 * Local X.
                 */
                this.roverRight.crossVectors(
                    this.roverUp,
                    this.roverLocalZ
                );

                if (
                    this.roverRight.lengthSq() <
                    0.000001
                ) {
                    this.roverRight.set(
                        1,
                        0,
                        0
                    );
                } else {
                    this.roverRight.normalize();
                }

                /*
                 * Recalculate local Z.
                 */
                this.roverLocalZ.crossVectors(
                    this.roverRight,
                    this.roverUp
                );

                this.roverLocalZ.normalize();

                /*
                 * Build complete rover orientation.
                 */
                this.rotationMatrix.makeBasis(
                    this.roverRight,
                    this.roverUp,
                    this.roverLocalZ
                );

                this.targetQuaternion.setFromRotationMatrix(
                    this.rotationMatrix
                );

                /*
                 * Smooth physical rover rotation.
                 */
                this.el.object3D.quaternion.slerp(
                    this.targetQuaternion,
                    0.35
                );
            },

        // =====================================================
        // TERRAIN FOLLOW
        // =====================================================

        updateTerrain:
            function (this: any) {
                const terrain =
                    this.data.terrain;

                if (!terrain) {
                    this.applyRoverRotation(
                        this.worldUp
                    );

                    return this.worldUp;
                }

                const terrainMesh =
                    terrain.getObject3D('mesh');

                if (!terrainMesh) {
                    this.applyRoverRotation(
                        this.worldUp
                    );

                    return this.worldUp;
                }

                this.rayOrigin.copy(
                    this.el.object3D.position
                );

                this.rayOrigin.y +=
                    5000;

                this.raycaster.set(
                    this.rayOrigin,
                    this.down
                );

                const hits =
                    this.raycaster.intersectObject(
                        terrainMesh,
                        true
                    );

                if (
                    !hits ||
                    hits.length === 0
                ) {
                    this.applyRoverRotation(
                        this.worldUp
                    );

                    return this.worldUp;
                }

                const hit =
                    hits[0];

                /*
                 * Keep rover on surface.
                 */
                this.el.object3D.position.y =
                    hit.point.y +
                    this.data.heightOffset;

                let normal =
                    this.worldUp;

                if (hit.face) {
                    const normalMatrix =
                        new THREE.Matrix3()
                            .getNormalMatrix(
                                hit.object.matrixWorld
                            );

                    normal =
                        hit.face.normal
                            .clone()
                            .applyMatrix3(
                                normalMatrix
                            )
                            .normalize();
                }

                /*
                 * Heading + terrain tilt.
                 */
                this.applyRoverRotation(
                    normal
                );

                return normal;
            },

        // =====================================================
        // CREATE DRIVE CAMERA
        // =====================================================

        createDriveCamera:
            function (this: any) {
                const scene =
                    this.el.sceneEl;

                /*
                 * Camera rig itself has no rotation.
                 */
                this.camRigEl =
                    document.createElement(
                        'a-entity'
                    );

                this.camRigEl.setAttribute(
                    'id',
                    'roverCamRig'
                );

                /*
                 * Actual camera.
                 */
                this.driveCamEl =
                    document.createElement(
                        'a-entity'
                    );

                this.driveCamEl.setAttribute(
                    'id',
                    'roverDriveCam'
                );

                this.driveCamEl.setAttribute(
                    'camera',
                    'active: true'
                );

                this.driveCamEl.setAttribute(
                    'look-controls',
                    'enabled: false'
                );

                this.camRigEl.appendChild(
                    this.driveCamEl
                );

                scene.appendChild(
                    this.camRigEl
                );

                /*
                 * Get current rover FRONT.
                 */
                this.updateForwardVector();

                /*
                 * Camera remains exactly as your
                 * current implementation.
                 */
                const behind =
                    this.forwardVector
                        .clone()
                        .multiplyScalar(-1);

                this.cameraDesired.copy(
                    this.el.object3D.position
                );

                this.cameraDesired.addScaledVector(
                    behind,
                    this.data.cameraDistance
                );

                this.cameraDesired.y +=
                    this.data.cameraHeight;

                this.camRigEl.object3D.position.copy(
                    this.cameraDesired
                );

                /*
                 * Look toward rover.
                 */
                this.cameraLookTarget.copy(
                    this.el.object3D.position
                );

                this.cameraLookTarget.y +=
                    this.data.cameraLookHeight;

                this.cameraWorldPosition.set(
                    this.cameraDesired.x,
                    this.cameraDesired.y,
                    this.cameraDesired.z
                );

                this.cameraLookMatrix.lookAt(
                    this.cameraWorldPosition,
                    this.cameraLookTarget,
                    this.worldUp
                );

                this.cameraTargetQuaternion.setFromRotationMatrix(
                    this.cameraLookMatrix
                );

                this.driveCamEl.object3D.quaternion.copy(
                    this.cameraTargetQuaternion
                );

                /*
                 * Activate rover camera.
                 */
                const activateCamera = () => {
                    if (
                        scene.systems &&
                        scene.systems.camera
                    ) {
                        scene.systems.camera.setActiveCamera(
                            this.driveCamEl
                        );
                    }
                };

                if (
                    this.driveCamEl.components &&
                    this.driveCamEl.components.camera
                ) {
                    activateCamera();
                } else {
                    this.driveCamEl.addEventListener(
                        'componentinitialized',
                        (event: any) => {
                            if (
                                event.detail &&
                                event.detail.name ===
                                    'camera'
                            ) {
                                activateCamera();
                            }
                        }
                    );
                }
            },

        // =====================================================
        // UPDATE CAMERA
        // =====================================================

        updateCamera:
            function (
                this: any,
                dt: number
            ) {
                if (
                    !this.camRigEl ||
                    !this.driveCamEl
                ) {
                    return;
                }

                /*
                 * Current rover front.
                 */
                this.updateForwardVector();

                /*
                 * Camera logic is unchanged.
                 *
                 * Because the visual GLB itself has been
                 * flipped by 180°, this same camera position
                 * now appears behind the rover visually.
                 */
                const behind =
                    this.forwardVector
                        .clone()
                        .multiplyScalar(-1);

                /*
                 * Desired rear camera position.
                 */
                this.cameraDesired.copy(
                    this.el.object3D.position
                );

                this.cameraDesired.addScaledVector(
                    behind,
                    this.data.cameraDistance
                );

                this.cameraDesired.y +=
                    this.data.cameraHeight;

                /*
                 * Smooth camera movement.
                 */
                const positionAlpha =
                    1 -
                    Math.exp(
                        -this.data.cameraFollowSpeed *
                            dt
                    );

                this.camRigEl.object3D.position.lerp(
                    this.cameraDesired,
                    positionAlpha
                );

                /*
                 * =================================================
                 * LOOK AT ROVER
                 * =================================================
                 */

                this.cameraLookTarget.copy(
                    this.el.object3D.position
                );

                this.cameraLookTarget.y +=
                    this.data.cameraLookHeight;

                /*
                 * Get actual camera world position.
                 */
                this.driveCamEl.object3D.getWorldPosition(
                    this.cameraWorldPosition
                );

                /*
                 * Build target rotation.
                 */
                this.cameraLookMatrix.lookAt(
                    this.cameraWorldPosition,
                    this.cameraLookTarget,
                    this.worldUp
                );

                this.cameraTargetQuaternion.setFromRotationMatrix(
                    this.cameraLookMatrix
                );

                /*
                 * Smooth camera rotation.
                 */
                const rotationAlpha =
                    1 -
                    Math.exp(
                        -this.data.cameraLookSpeed *
                            dt
                    );

                this.driveCamEl.object3D.quaternion.slerp(
                    this.cameraTargetQuaternion,
                    rotationAlpha
                );
            },

        // =====================================================
        // ENTER DRIVE MODE
        // =====================================================

        enterRoverMode:
            function (this: any) {
                if (this.isDriving) {
                    return;
                }

                this.isNear = false;
                this.isDriving = true;

                /*
                 * Remove enter button.
                 */
                if (
                    this.uiEntity &&
                    this.uiEntity.parentNode
                ) {
                    this.uiEntity.parentNode.removeChild(
                        this.uiEntity
                    );

                    this.uiEntity = null;
                }

                /*
                 * Stop normal A-Frame movement.
                 */
                this.el.removeAttribute(
                    'movement-controls'
                );

                /*
                 * This component now controls
                 * rover terrain/orientation.
                 */
                this.el.removeAttribute(
                    'rover-snapper'
                );

                /*
                 * Freeze animation on LAST FRAME.
                 */
                this.freezeAnimationAtLastFrame();

                /*
                 * =================================================
                 * ONLY NEW BEHAVIOR
                 * =================================================
                 *
                 * Flip the visual rover 180°.
                 *
                 * We do NOT change:
                 * - heading
                 * - movement
                 * - steering
                 * - camera math
                 * - terrain math
                 */
                this.flipVisualRover();

                /*
                 * If model wasn't ready yet, flip it as
                 * soon as it finishes loading.
                 */
                if (!this.visualFlipApplied) {
                    this.el.addEventListener(
                        'model-loaded',
                        () => {
                            this.flipVisualRover();
                        },
                        { once: true }
                    );
                }

                /*
                 * Get initial heading.
                 */
                this.getCurrentHeading();

                /*
                 * Stop immediately.
                 */
                this.currentSpeed = 0;

                /*
                 * Find wheels.
                 */
                this.bindWheelNodes();

                /*
                 * Create rear chase camera.
                 */
                this.createDriveCamera();

                /*
                 * Snap rover to terrain.
                 */
                this.updateTerrain();

                this.el.emit(
                    'enter-rover-mode',
                    {
                        roverEl: this.el
                    },
                    true
                );
            },

        // =====================================================
        // UI
        // =====================================================

        setupUI: function (this: any) {
            const scene =
                this.el.sceneEl;

            const cameraEl =
                document.querySelector(
                    '[camera]'
                ) ||
                scene.camera?.el;

            // =================================================
            // RETICLE
            // =================================================

            if (
                cameraEl &&
                !cameraEl.querySelector(
                    '.mars-reticle'
                )
            ) {
                const reticle =
                    document.createElement(
                        'a-entity'
                    );

                reticle.setAttribute(
                    'class',
                    'mars-reticle'
                );

                reticle.setAttribute(
                    'cursor',
                    `fuse: true; fuseTimeout: ${this.data.holdDuration}`
                );

                reticle.setAttribute(
                    'raycaster',
                    'objects: .mars-clickable; far: 200'
                );

                reticle.setAttribute(
                    'position',
                    '0 0 -1'
                );

                reticle.setAttribute(
                    'geometry',
                    'primitive: ring; radiusInner: 0.015; radiusOuter: 0.02'
                );

                reticle.setAttribute(
                    'material',
                    'color: #ffffff; shader: flat; opacity: 0.9; depthTest: false'
                );

                cameraEl.appendChild(
                    reticle
                );
            }

            // =================================================
            // UI ROOT
            // =================================================

            this.uiEntity =
                document.createElement(
                    'a-entity'
                );

            this.uiEntity.setAttribute(
                'visible',
                'false'
            );

            // =================================================
            // BUTTON
            // =================================================

            const button =
                document.createElement(
                    'a-box'
                );

            button.setAttribute(
                'width',
                '10'
            );

            button.setAttribute(
                'height',
                '3.2'
            );

            button.setAttribute(
                'depth',
                '0.2'
            );

            button.setAttribute(
                'color',
                '#1a0d0a'
            );

            button.setAttribute(
                'material',
                'shader: flat; opacity: 0.95'
            );

            button.setAttribute(
                'class',
                'mars-clickable'
            );

            // =================================================
            // TITLE
            // =================================================

            const title =
                document.createElement(
                    'a-text'
                );

            title.setAttribute(
                'value',
                'ENTER ROVER MODE'
            );

            title.setAttribute(
                'align',
                'center'
            );

            title.setAttribute(
                'color',
                '#ffb89e'
            );

            title.setAttribute(
                'width',
                '22'
            );

            title.setAttribute(
                'position',
                '0 0.5 0.2'
            );

            // =================================================
            // SUBTITLE
            // =================================================

            const subtitle =
                document.createElement(
                    'a-text'
                );

            subtitle.setAttribute(
                'value',
                '[ Hold Gaze or Click to Drive ]'
            );

            subtitle.setAttribute(
                'align',
                'center'
            );

            subtitle.setAttribute(
                'color',
                '#ffffff'
            );

            subtitle.setAttribute(
                'width',
                '14'
            );

            subtitle.setAttribute(
                'position',
                '0 -0.5 0.2'
            );

            button.appendChild(
                title
            );

            button.appendChild(
                subtitle
            );

            this.uiEntity.appendChild(
                button
            );

            scene.appendChild(
                this.uiEntity
            );

            // =================================================
            // CLICK
            // =================================================

            button.addEventListener(
                'click',
                () => {
                    this.enterRoverMode();
                }
            );

            // =================================================
            // ENTER / GAZE
            // =================================================

            button.addEventListener(
                'mouseenter',
                () => {
                    button.setAttribute(
                        'color',
                        '#d64622'
                    );

                    if (!this.holdTimer) {
                        this.holdTimer =
                            setTimeout(
                                () => {
                                    this.enterRoverMode();
                                },
                                this.data.holdDuration
                            );
                    }
                }
            );

            // =================================================
            // LEAVE / GAZE
            // =================================================

            button.addEventListener(
                'mouseleave',
                () => {
                    button.setAttribute(
                        'color',
                        '#1a0d0a'
                    );

                    if (
                        this.holdTimer
                    ) {
                        clearTimeout(
                            this.holdTimer
                        );

                        this.holdTimer = null;
                    }
                }
            );
        },

        // =====================================================
        // MAIN TICK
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

            // =================================================
            // DRIVE MODE
            // =================================================

            if (this.isDriving) {
                // ---------------------------------------------
                // STEERING
                // ---------------------------------------------

                const steering =
                    (this.keys.d ? 1 : 0) -
                    (this.keys.a ? 1 : 0);

                // ---------------------------------------------
                // THROTTLE
                // ---------------------------------------------

                let throttle =
                    (this.keys.w ? 1 : 0) -
                    (this.keys.s ? 1 : 0);

                /*
                 * A/D by themselves also drive forward.
                 *
                 * D = forward-right
                 * A = forward-left
                 */
                if (
                    throttle === 0 &&
                    steering !== 0
                ) {
                    throttle = 1;
                }

                // ---------------------------------------------
                // TARGET SPEED
                // ---------------------------------------------

                let targetSpeed = 0;

                if (throttle > 0) {
                    targetSpeed =
                        this.data.maxSpeed;
                } else if (throttle < 0) {
                    targetSpeed =
                        -this.data.reverseSpeed;
                }

                // ---------------------------------------------
                // ACCELERATION RATE
                // ---------------------------------------------

                let acceleration =
                    this.data.acceleration;

                if (throttle < 0) {
                    acceleration =
                        this.data.reverseAcceleration;
                }

                if (throttle === 0) {
                    acceleration =
                        this.data.deceleration;
                }

                // ---------------------------------------------
                // SPEED SMOOTHING
                // ---------------------------------------------

                const speedDifference =
                    targetSpeed -
                    this.currentSpeed;

                const maxChange =
                    acceleration *
                    dt;

                if (
                    Math.abs(
                        speedDifference
                    ) <= maxChange
                ) {
                    this.currentSpeed =
                        targetSpeed;
                } else {
                    this.currentSpeed +=
                        Math.sign(
                            speedDifference
                        ) *
                        maxChange;
                }

                // ---------------------------------------------
                // TURNING
                // ---------------------------------------------

                if (
                    steering !== 0 &&
                    Math.abs(
                        this.currentSpeed
                    ) > 0.01
                ) {
                    const speedRatio =
                        Math.min(
                            Math.abs(
                                this.currentSpeed
                            ) /
                                this.data.maxSpeed,
                            1
                        );

                    /*
                     * Smoother steering.
                     */
                    const speedFactor =
                        0.35 +
                        speedRatio * 0.65;

                    /*
                     * Important:
                     *
                     * forwardSign = -1
                     *
                     * D must rotate the rover
                     * toward the visual right.
                     */
                    const turnDirection =
                        this.data.forwardSign;

                    const reverseFactor =
                        this.currentSpeed >= 0
                            ? 1
                            : -1;

                    const turnAmount =
                        steering *
                        turnDirection *
                        this.data.turnSpeed *
                        speedFactor *
                        reverseFactor *
                        dt;

                    /*
                     * Actual rover heading.
                     */
                    this.headingYaw +=
                        turnAmount;
                }

                // ---------------------------------------------
                // NORMALIZE HEADING
                // ---------------------------------------------

                this.headingYaw =
                    THREE.MathUtils.euclideanModulo(
                        this.headingYaw +
                            Math.PI,
                        Math.PI * 2
                    ) -
                    Math.PI;

                // ---------------------------------------------
                // MOVEMENT
                // ---------------------------------------------

                if (
                    Math.abs(
                        this.currentSpeed
                    ) > 0.0001
                ) {
                    /*
                     * This is the SAME vector
                     * used by the camera.
                     */
                    this.updateForwardVector();

                    /*
                     * Positive speed = front.
                     *
                     * Negative speed = back.
                     */
                    this.el.object3D.position.addScaledVector(
                        this.forwardVector,
                        this.currentSpeed *
                            dt
                    );
                }

                // ---------------------------------------------
                // TERRAIN
                // ---------------------------------------------

                this.updateTerrain();

                // ---------------------------------------------
                // WHEELS
                // ---------------------------------------------

                if (
                    this.wheels.length > 0 &&
                    Math.abs(
                        this.currentSpeed
                    ) > 0.001
                ) {
                    const rotation =
                        (
                            this.currentSpeed *
                            dt
                        ) /
                        Math.max(
                            this.data.wheelRadius,
                            0.01
                        );

                    this.wheels.forEach(
                        (wheel: any) => {
                            wheel.rotation.x +=
                                rotation;
                        }
                    );
                }

                // ---------------------------------------------
                // CAMERA
                // ---------------------------------------------

                this.updateCamera(dt);

                return;
            }

            // =================================================
            // NORMAL PROXIMITY MODE
            // =================================================

            if (!this.uiEntity) {
                return;
            }

            const activeCamera =
                this.el.sceneEl.camera?.el;

            if (!activeCamera) {
                return;
            }

            /*
             * These vectors are initialized in init().
             */
            this.el.object3D.getWorldPosition(
                this.roverPos
            );

            activeCamera.object3D.getWorldPosition(
                this.playerPos
            );

            const distance =
                this.roverPos.distanceTo(
                    this.playerPos
                );

            if (
                distance <=
                this.data.triggerDistance
            ) {
                if (!this.isNear) {
                    this.isNear = true;

                    this.uiEntity.setAttribute(
                        'visible',
                        'true'
                    );
                }

                this.uiEntity.object3D.position.copy(
                    this.roverPos
                );

                this.uiEntity.object3D.position.y +=
                    this.data.uiHeightOffset;

                this.uiEntity.object3D.lookAt(
                    this.playerPos
                );
            } else {
                if (this.isNear) {
                    this.isNear = false;

                    this.uiEntity.setAttribute(
                        'visible',
                        'false'
                    );

                    if (this.holdTimer) {
                        clearTimeout(
                            this.holdTimer
                        );

                        this.holdTimer = null;
                    }
                }
            }
        }
    });
};