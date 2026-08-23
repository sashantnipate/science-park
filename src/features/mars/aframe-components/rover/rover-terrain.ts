import { RoverContext } from './types';
import { updateForwardVector } from './rover-movement';

export const applyRoverRotation = (ctx: RoverContext, terrainNormal: any): void => {
    /*
     * Current horizontal forward.
     */
    updateForwardVector(ctx);

    ctx.projectedForward.copy(ctx.forwardVector);

    /*
     * Follow terrain slope while
     * preserving heading.
     */
    if (terrainNormal) {
        const normalComponent = terrainNormal.dot(ctx.projectedForward);
        ctx.projectedForward.addScaledVector(terrainNormal, -normalComponent);
    }

    if (ctx.projectedForward.lengthSq() < 0.000001) {
        ctx.projectedForward.copy(ctx.forwardVector);
    }

    ctx.projectedForward.normalize();

    // Terrain normal
    ctx.roverUp.copy(terrainNormal || ctx.worldUp);
    ctx.roverUp.normalize();

    /*
     * Local +Z is opposite the
     * model's visual front.
     *
     * For front = -Z,
     * local +Z points backward.
     */
    ctx.roverLocalZ.copy(ctx.projectedForward);
    ctx.roverLocalZ.multiplyScalar(ctx.data.forwardSign);

    /*
     * Local X.
     */
    ctx.roverRight.crossVectors(ctx.roverUp, ctx.roverLocalZ);

    if (ctx.roverRight.lengthSq() < 0.000001) {
        ctx.roverRight.set(1, 0, 0);
    } else {
        ctx.roverRight.normalize();
    }

    /*
     * Recalculate local Z.
     */
    ctx.roverLocalZ.crossVectors(ctx.roverRight, ctx.roverUp);
    ctx.roverLocalZ.normalize();

    /*
     * Build complete rover orientation.
     */
    ctx.rotationMatrix.makeBasis(
        ctx.roverRight,
        ctx.roverUp,
        ctx.roverLocalZ
    );

    ctx.targetQuaternion.setFromRotationMatrix(ctx.rotationMatrix);

    /*
     * Smooth physical rover rotation.
     */
    ctx.el.object3D.quaternion.slerp(ctx.targetQuaternion, 0.35);
};

export const updateTerrain = (ctx: RoverContext): any => {
    const terrain = ctx.data.terrain;

    if (!terrain) {
        applyRoverRotation(ctx, ctx.worldUp);
        return ctx.worldUp;
    }

    const terrainMesh = terrain.getObject3D('mesh');

    if (!terrainMesh) {
        applyRoverRotation(ctx, ctx.worldUp);
        return ctx.worldUp;
    }

    ctx.rayOrigin.copy(ctx.el.object3D.position);
    ctx.rayOrigin.y += 5000;

    ctx.raycaster.set(ctx.rayOrigin, ctx.down);

    const hits = ctx.raycaster.intersectObject(terrainMesh, true);

    if (!hits || hits.length === 0) {
        applyRoverRotation(ctx, ctx.worldUp);
        return ctx.worldUp;
    }

    const hit = hits[0];

    /*
     * Keep rover on surface.
     */
    ctx.el.object3D.position.y = hit.point.y + ctx.data.heightOffset;

    let normal = ctx.worldUp;

    if (hit.face) {
        const normalMatrix = new ctx.THREE.Matrix3().getNormalMatrix(
            hit.object.matrixWorld
        );

        normal = hit.face.normal
            .clone()
            .applyMatrix3(normalMatrix)
            .normalize();
    }

    /*
     * Heading + terrain tilt.
     */
    applyRoverRotation(ctx, normal);

    return normal;
};
