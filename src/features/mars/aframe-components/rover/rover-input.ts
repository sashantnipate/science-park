import { RoverContext } from './types';

export const initRoverInput = (ctx: RoverContext) => {
    ctx.keys = {
        w: false,
        s: false,
        a: false,
        d: false
    };

    ctx.onKeyDown = (event: KeyboardEvent) => {
        const key = event.key.toLowerCase();

        if (key === 'w' || key === 'arrowup') {
            ctx.keys.w = true;
        }
        if (key === 's' || key === 'arrowdown') {
            ctx.keys.s = true;
        }
        if (key === 'a' || key === 'arrowleft') {
            ctx.keys.a = true;
        }
        if (key === 'd' || key === 'arrowright') {
            ctx.keys.d = true;
        }
    };

    ctx.onKeyUp = (event: KeyboardEvent) => {
        const key = event.key.toLowerCase();

        if (key === 'w' || key === 'arrowup') {
            ctx.keys.w = false;
        }
        if (key === 's' || key === 'arrowdown') {
            ctx.keys.s = false;
        }
        if (key === 'a' || key === 'arrowleft') {
            ctx.keys.a = false;
        }
        if (key === 'd' || key === 'arrowright') {
            ctx.keys.d = false;
        }
    };

    window.addEventListener('keydown', ctx.onKeyDown);
    window.addEventListener('keyup', ctx.onKeyUp);
};

export const removeRoverInput = (ctx: RoverContext) => {
    if (ctx.onKeyDown) {
        window.removeEventListener('keydown', ctx.onKeyDown);
    }
    if (ctx.onKeyUp) {
        window.removeEventListener('keyup', ctx.onKeyUp);
    }
};
