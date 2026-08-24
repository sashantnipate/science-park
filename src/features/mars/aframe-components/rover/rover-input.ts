import { RoverContext } from './types';
import { startRoverAudio } from './rover-audio';

export const initRoverInput = (
    ctx: RoverContext
): void => {

    ctx.keys = {
        w: false,
        s: false,
        a: false,
        d: false
    };

    ctx.onKeyDown = (
        event: KeyboardEvent
    ) => {

        const key =
            event.key.toLowerCase();


        /*
         * =========================================
         * W / FORWARD
         * =========================================
         */

        if (
            key === 'w' ||
            key === 'arrowup'
        ) {

            ctx.keys.w = true;

            /*
             * IMPORTANT:
             *
             * Start audio directly from
             * the keyboard user gesture.
             */
            if (ctx.isDriving) {
                startRoverAudio(ctx);
            }

            return;
        }


        /*
         * =========================================
         * S / REVERSE
         * =========================================
         */

        if (
            key === 's' ||
            key === 'arrowdown'
        ) {

            ctx.keys.s = true;

            if (ctx.isDriving) {
                startRoverAudio(ctx);
            }

            return;
        }


        /*
         * =========================================
         * A / LEFT
         * =========================================
         */

        if (
            key === 'a' ||
            key === 'arrowleft'
        ) {

            ctx.keys.a = true;

            /*
             * A by itself also drives the rover
             * forward in your movement system.
             */
            if (ctx.isDriving) {
                startRoverAudio(ctx);
            }

            return;
        }


        /*
         * =========================================
         * D / RIGHT
         * =========================================
         */

        if (
            key === 'd' ||
            key === 'arrowright'
        ) {

            ctx.keys.d = true;

            /*
             * D by itself also drives the rover
             * forward in your movement system.
             */
            if (ctx.isDriving) {
                startRoverAudio(ctx);
            }

            return;
        }
    };


    ctx.onKeyUp = (
        event: KeyboardEvent
    ) => {

        const key =
            event.key.toLowerCase();


        if (
            key === 'w' ||
            key === 'arrowup'
        ) {
            ctx.keys.w = false;
        }


        if (
            key === 's' ||
            key === 'arrowdown'
        ) {
            ctx.keys.s = false;
        }


        if (
            key === 'a' ||
            key === 'arrowleft'
        ) {
            ctx.keys.a = false;
        }


        if (
            key === 'd' ||
            key === 'arrowright'
        ) {
            ctx.keys.d = false;
        }
    };


    window.addEventListener(
        'keydown',
        ctx.onKeyDown
    );

    window.addEventListener(
        'keyup',
        ctx.onKeyUp
    );
};


export const removeRoverInput = (
    ctx: RoverContext
): void => {

    if (ctx.onKeyDown) {
        window.removeEventListener(
            'keydown',
            ctx.onKeyDown
        );
    }

    if (ctx.onKeyUp) {
        window.removeEventListener(
            'keyup',
            ctx.onKeyUp
        );
    }
};