import { RoverContext } from './types';

export const setupUI = (ctx: RoverContext): void => {
    const scene = ctx.el.sceneEl;

    const cameraEl =
        document.querySelector('[camera]') || scene.camera?.el;

    // =================================================
    // RETICLE
    // =================================================
    if (cameraEl && !cameraEl.querySelector('.mars-reticle')) {
        const reticle = document.createElement('a-entity');
        reticle.setAttribute('class', 'mars-reticle');
        reticle.setAttribute(
            'cursor',
            `fuse: true; fuseTimeout: ${ctx.data.holdDuration}`
        );
        reticle.setAttribute(
            'raycaster',
            'objects: .mars-clickable; far: 200'
        );
        reticle.setAttribute('position', '0 0 -1');
        reticle.setAttribute(
            'geometry',
            'primitive: ring; radiusInner: 0.015; radiusOuter: 0.02'
        );
        reticle.setAttribute(
            'material',
            'color: #ffffff; shader: flat; opacity: 0.9; depthTest: false'
        );
        cameraEl.appendChild(reticle);
    }

    // =================================================
    // UI ROOT
    // =================================================
    ctx.uiEntity = document.createElement('a-entity');
    ctx.uiEntity.setAttribute('visible', 'false');

    // =================================================
    // BUTTON
    // =================================================
    const button = document.createElement('a-box');
    button.setAttribute('width', '10');
    button.setAttribute('height', '3.2');
    button.setAttribute('depth', '0.2');
    button.setAttribute('color', '#1a0d0a');
    button.setAttribute('material', 'shader: flat; opacity: 0.95');
    button.setAttribute('class', 'mars-clickable');

    // =================================================
    // TITLE
    // =================================================
    const title = document.createElement('a-text');
    title.setAttribute('value', 'ENTER ROVER MODE');
    title.setAttribute('align', 'center');
    title.setAttribute('color', '#ffb89e');
    title.setAttribute('width', '22');
    title.setAttribute('position', '0 0.5 0.2');

    // =================================================
    // SUBTITLE
    // =================================================
    const subtitle = document.createElement('a-text');
    subtitle.setAttribute('value', '[ Hold Gaze or Click to Drive ]');
    subtitle.setAttribute('align', 'center');
    subtitle.setAttribute('color', '#ffffff');
    subtitle.setAttribute('width', '14');
    subtitle.setAttribute('position', '0 -0.5 0.2');

    button.appendChild(title);
    button.appendChild(subtitle);
    ctx.uiEntity.appendChild(button);
    scene.appendChild(ctx.uiEntity);

    // =================================================
    // CLICK
    // =================================================
    button.addEventListener('click', () => {
        ctx.enterRoverMode();
    });

    // =================================================
    // ENTER / GAZE
    // =================================================
    button.addEventListener('mouseenter', () => {
        button.setAttribute('color', '#d64622');

        if (!ctx.holdTimer) {
            ctx.holdTimer = setTimeout(() => {
                ctx.enterRoverMode();
            }, ctx.data.holdDuration);
        }
    });

    // =================================================
    // LEAVE / GAZE
    // =================================================
    button.addEventListener('mouseleave', () => {
        button.setAttribute('color', '#1a0d0a');

        if (ctx.holdTimer) {
            clearTimeout(ctx.holdTimer);
            ctx.holdTimer = null;
        }
    });
};

export const updateProximity = (ctx: RoverContext): void => {
    if (!ctx.uiEntity) {
        return;
    }

    const activeCamera = ctx.el.sceneEl.camera?.el;

    if (!activeCamera) {
        return;
    }

    /*
     * These vectors are initialized in init().
     */
    ctx.el.object3D.getWorldPosition((ctx as any).roverPos);
    activeCamera.object3D.getWorldPosition((ctx as any).playerPos);

    const distance = (ctx as any).roverPos.distanceTo((ctx as any).playerPos);

    if (distance <= ctx.data.triggerDistance) {
        if (!ctx.isNear) {
            ctx.isNear = true;
            ctx.uiEntity.setAttribute('visible', 'true');
        }

        ctx.uiEntity.object3D.position.copy((ctx as any).roverPos);
        ctx.uiEntity.object3D.position.y += ctx.data.uiHeightOffset;
        ctx.uiEntity.object3D.lookAt((ctx as any).playerPos);
    } else {
        if (ctx.isNear) {
            ctx.isNear = false;
            ctx.uiEntity.setAttribute('visible', 'false');

            if (ctx.holdTimer) {
                clearTimeout(ctx.holdTimer);
                ctx.holdTimer = null;
            }
        }
    }
};

export const removeRoverUI = (ctx: RoverContext): void => {
    if (ctx.holdTimer) {
        clearTimeout(ctx.holdTimer);
        ctx.holdTimer = null;
    }

    if (ctx.uiEntity && ctx.uiEntity.parentNode) {
        ctx.uiEntity.parentNode.removeChild(ctx.uiEntity);
    }
    ctx.uiEntity = null;
};
