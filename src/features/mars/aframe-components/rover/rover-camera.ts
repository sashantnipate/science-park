import { RoverContext } from './types';
import { updateForwardVector } from './rover-movement';

export const createDriveCamera = (ctx: RoverContext): void => {
    const scene = ctx.el.sceneEl;

    /*
     * Camera rig itself has no rotation.
     */
    ctx.camRigEl = document.createElement('a-entity');
    ctx.camRigEl.setAttribute('id', 'roverCamRig');

    /*
     * Actual camera.
     */
    ctx.driveCamEl = document.createElement('a-entity');
    ctx.driveCamEl.setAttribute('id', 'roverDriveCam');
    ctx.driveCamEl.setAttribute('camera', 'active: true');
    ctx.driveCamEl.setAttribute('look-controls', 'enabled: false');

    ctx.camRigEl.appendChild(ctx.driveCamEl);
    scene.appendChild(ctx.camRigEl);

    /*
     * Get current rover FRONT.
     */
    updateForwardVector(ctx);

    /*
     * Camera remains exactly as your
     * current implementation.
     */
    const behind = ctx.forwardVector.clone().multiplyScalar(-1);

    ctx.cameraDesired.copy(ctx.el.object3D.position);
    ctx.cameraDesired.addScaledVector(behind, ctx.data.cameraDistance);
    ctx.cameraDesired.y += ctx.data.cameraHeight;

    ctx.camRigEl.object3D.position.copy(ctx.cameraDesired);

    /*
     * Look toward rover.
     */
    ctx.cameraLookTarget.copy(ctx.el.object3D.position);
    ctx.cameraLookTarget.y += ctx.data.cameraLookHeight;

    ctx.cameraWorldPosition.set(
        ctx.cameraDesired.x,
        ctx.cameraDesired.y,
        ctx.cameraDesired.z
    );

    ctx.cameraLookMatrix.lookAt(
        ctx.cameraWorldPosition,
        ctx.cameraLookTarget,
        ctx.worldUp
    );

    ctx.cameraTargetQuaternion.setFromRotationMatrix(ctx.cameraLookMatrix);
    ctx.driveCamEl.object3D.quaternion.copy(ctx.cameraTargetQuaternion);

    /*
     * Activate rover camera.
     */
    const activateCamera = () => {
        if (scene.systems && scene.systems.camera) {
            scene.systems.camera.setActiveCamera(ctx.driveCamEl);
        }
    };

    if (ctx.driveCamEl.components && ctx.driveCamEl.components.camera) {
        activateCamera();
    } else {
        ctx.driveCamEl.addEventListener(
            'componentinitialized',
            (event: any) => {
                if (event.detail && event.detail.name === 'camera') {
                    activateCamera();
                }
            }
        );
    }
};

export const updateCamera = (ctx: RoverContext, dt: number): void => {
    if (!ctx.camRigEl || !ctx.driveCamEl) {
        return;
    }

    /*
     * Current rover front.
     */
    updateForwardVector(ctx);

    /*
     * Camera logic is unchanged.
     *
     * Because the visual GLB itself has been
     * flipped by 180°, this same camera position
     * now appears behind the rover visually.
     */
    const behind = ctx.forwardVector.clone().multiplyScalar(-1);

    /*
     * Desired rear camera position.
     */
    ctx.cameraDesired.copy(ctx.el.object3D.position);
    ctx.cameraDesired.addScaledVector(behind, ctx.data.cameraDistance);
    ctx.cameraDesired.y += ctx.data.cameraHeight;

    /*
     * Smooth camera movement.
     */
    const positionAlpha = 1 - Math.exp(-ctx.data.cameraFollowSpeed * dt);
    ctx.camRigEl.object3D.position.lerp(ctx.cameraDesired, positionAlpha);

    /*
     * =================================================
     * LOOK AT ROVER
     * =================================================
     */
    ctx.cameraLookTarget.copy(ctx.el.object3D.position);
    ctx.cameraLookTarget.y += ctx.data.cameraLookHeight;

    /*
     * Get actual camera world position.
     */
    ctx.driveCamEl.object3D.getWorldPosition(ctx.cameraWorldPosition);

    /*
     * Build target rotation.
     */
    ctx.cameraLookMatrix.lookAt(
        ctx.cameraWorldPosition,
        ctx.cameraLookTarget,
        ctx.worldUp
    );

    ctx.cameraTargetQuaternion.setFromRotationMatrix(ctx.cameraLookMatrix);

    /*
     * Smooth camera rotation.
     */
    const rotationAlpha = 1 - Math.exp(-ctx.data.cameraLookSpeed * dt);
    ctx.driveCamEl.object3D.quaternion.slerp(
        ctx.cameraTargetQuaternion,
        rotationAlpha
    );
};

export const removeDriveCamera = (ctx: RoverContext): void => {
    if (ctx.camRigEl && ctx.camRigEl.parentNode) {
        ctx.camRigEl.parentNode.removeChild(ctx.camRigEl);
    }
    ctx.camRigEl = null;
    ctx.driveCamEl = null;
};
