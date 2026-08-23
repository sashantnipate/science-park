import { RoverContext } from './types';

export const getCurrentHeading = (ctx: RoverContext): void => {
    const euler = new ctx.THREE.Euler().setFromQuaternion(
        ctx.el.object3D.quaternion,
        'YXZ'
    );

    ctx.headingYaw = euler.y;

    ctx.headingYaw =
        ctx.THREE.MathUtils.euclideanModulo(
            ctx.headingYaw + Math.PI,
            Math.PI * 2
        ) - Math.PI;
};

export const updateForwardVector = (ctx: RoverContext): any => {
    /*
     * Curiosity's visual front.
     *
     * With:
     * forwardSign = -1
     *
     * local front = -Z.
     */
    ctx.baseForward.set(0, 0, ctx.data.forwardSign);

    ctx.forwardVector.copy(ctx.baseForward);

    /*
     * Rotate the visual front according
     * to rover heading.
     */
    ctx.forwardVector.applyAxisAngle(ctx.worldUp, ctx.headingYaw);

    ctx.forwardVector.normalize();

    return ctx.forwardVector;
};

export const updateRoverMovement = (ctx: RoverContext, dt: number): void => {
    // ---------------------------------------------
    // STEERING
    // ---------------------------------------------
    const steering = (ctx.keys.d ? 1 : 0) - (ctx.keys.a ? 1 : 0);

    // ---------------------------------------------
    // THROTTLE
    // ---------------------------------------------
    let throttle = (ctx.keys.w ? 1 : 0) - (ctx.keys.s ? 1 : 0);

    /*
     * A/D by themselves also drive forward.
     *
     * D = forward-right
     * A = forward-left
     */
    if (throttle === 0 && steering !== 0) {
        throttle = 1;
    }

    // ---------------------------------------------
    // TARGET SPEED
    // ---------------------------------------------
    let targetSpeed = 0;

    if (throttle > 0) {
        targetSpeed = ctx.data.maxSpeed;
    } else if (throttle < 0) {
        targetSpeed = -ctx.data.reverseSpeed;
    }

    // ---------------------------------------------
    // ACCELERATION RATE
    // ---------------------------------------------
    let acceleration = ctx.data.acceleration;

    if (throttle < 0) {
        acceleration = ctx.data.reverseAcceleration;
    }

    if (throttle === 0) {
        acceleration = ctx.data.deceleration;
    }

    // ---------------------------------------------
    // SPEED SMOOTHING
    // ---------------------------------------------
    const speedDifference = targetSpeed - ctx.currentSpeed;
    const maxChange = acceleration * dt;

    if (Math.abs(speedDifference) <= maxChange) {
        ctx.currentSpeed = targetSpeed;
    } else {
        ctx.currentSpeed += Math.sign(speedDifference) * maxChange;
    }

    // ---------------------------------------------
    // TURNING
    // ---------------------------------------------
    if (steering !== 0 && Math.abs(ctx.currentSpeed) > 0.01) {
        const speedRatio = Math.min(
            Math.abs(ctx.currentSpeed) / ctx.data.maxSpeed,
            1
        );

        /*
         * Smoother steering.
         */
        const speedFactor = 0.35 + speedRatio * 0.65;

        /*
         * Important:
         *
         * forwardSign = -1
         *
         * D must rotate the rover
         * toward the visual right.
         */
        const turnDirection = ctx.data.forwardSign;
        const reverseFactor = ctx.currentSpeed >= 0 ? 1 : -1;
        const turnAmount =
            steering *
            turnDirection *
            ctx.data.turnSpeed *
            speedFactor *
            reverseFactor *
            dt;

        /*
         * Actual rover heading.
         */
        ctx.headingYaw += turnAmount;
    }

    // ---------------------------------------------
    // NORMALIZE HEADING
    // ---------------------------------------------
    ctx.headingYaw =
        ctx.THREE.MathUtils.euclideanModulo(
            ctx.headingYaw + Math.PI,
            Math.PI * 2
        ) - Math.PI;

    // ---------------------------------------------
    // MOVEMENT
    // ---------------------------------------------
    if (Math.abs(ctx.currentSpeed) > 0.0001) {
        /*
         * This is the SAME vector
         * used by the camera.
         */
        updateForwardVector(ctx);

        /*
         * Positive speed = front.
         *
         * Negative speed = back.
         */
        ctx.el.object3D.position.addScaledVector(
            ctx.forwardVector,
            ctx.currentSpeed * dt
        );
    }

    // ---------------------------------------------
    // WHEELS
    // ---------------------------------------------
    if (ctx.wheels.length > 0 && Math.abs(ctx.currentSpeed) > 0.001) {
        const rotation =
            (ctx.currentSpeed * dt) / Math.max(ctx.data.wheelRadius, 0.01);

        ctx.wheels.forEach((wheel: any) => {
            wheel.rotation.x += rotation;
        });
    }
};
