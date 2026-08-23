import { RoverContext } from './types';

export const flipVisualRover = (ctx: RoverContext): boolean => {
    if (ctx.visualFlipApplied) {
        return true;
    }

    const mesh = ctx.el.getObject3D('mesh');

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
    mesh.rotation.y += ctx.visualFlipRadians;

    mesh.updateMatrixWorld(true);

    ctx.visualFlipApplied = true;

    return true;
};

export const bindWheelNodes = (ctx: RoverContext): void => {
    const mesh = ctx.el.getObject3D('mesh');

    if (!mesh) {
        return;
    }

    ctx.wheels = [];

    mesh.traverse((node: any) => {
        if (!node.name) {
            return;
        }

        const name = node.name.toLowerCase();

        if (name.includes('wheel') || name.includes('tire')) {
            ctx.wheels.push(node);
        }
    });
};

export const freezeAnimationAtLastFrame = (ctx: RoverContext): void => {
    const mesh = ctx.el.getObject3D('mesh');

    if (!mesh) {
        return;
    }

    const clips = mesh.animations || [];

    if (!clips || clips.length === 0) {
        return;
    }

    /*
     * Let our mixer take control.
     */
    ctx.el.removeAttribute('animation-mixer');

    if (ctx.animationMixer) {
        ctx.animationMixer.stopAllAction();
    }

    ctx.animationMixer = new ctx.THREE.AnimationMixer(mesh);

    ctx.animationActions = [];

    clips.forEach((clip: any) => {
        const action = ctx.animationMixer.clipAction(clip);

        action.reset();

        action.setLoop(ctx.THREE.LoopOnce, 1);

        action.clampWhenFinished = true;

        action.enabled = true;

        action.play();

        /*
         * Go directly to the final
         * frame of the animation.
         */
        action.time = Math.max(clip.duration - 0.00001, 0);

        /*
         * Freeze.
         */
        action.paused = true;

        ctx.animationActions.push(action);
    });

    /*
     * Force final pose.
     */
    ctx.animationMixer.update(0);
};
