import { RoverContext } from './types';

const AUDIO_SRC = '/audio/rover-motor-loop.mp3';

export const initRoverAudio = (
    ctx: RoverContext
): void => {
    const audio = new Audio(AUDIO_SRC);

    audio.preload = 'auto';
    audio.loop = true;

    /*
     * Allow playback speed to affect pitch where supported.
     */
    try {
        audio.preservesPitch = false;
    } catch {
        // Ignore browsers that do not support this property.
    }

    audio.volume = 0;
    audio.playbackRate = 1;

    ctx.motorAudio = audio;
    ctx.motorAudioStarted = false;

    audio.addEventListener('loadedmetadata', () => {
        /*
         * Always start from the beginning of the
         * 3-second motor clip.
         */
        try {
            audio.currentTime = 0;
        } catch {
            // Ignore.
        }
    }, { once: true });

    audio.addEventListener('error', () => {
        console.error(
            '[Rover Audio] Audio error:',
            audio.error
        );
    });

    console.log(
        '[Rover Audio] Initialized:',
        AUDIO_SRC
    );
};


/*
 * Start the motor audio.
 *
 * This should be called from:
 * - keyboard input
 * - touch
 * - mouse
 *
 * so the browser accepts playback.
 */
export const startRoverAudio = (
    ctx: RoverContext
): void => {

    const audio = ctx.motorAudio;

    if (!audio) {
        console.error(
            '[Rover Audio] Audio object does not exist.'
        );

        return;
    }

    /*
     * Already playing.
     */
    if (!audio.paused) {
        return;
    }

    /*
     * Restart the 3-second clip from the beginning
     * if it has ended.
     */
    if (audio.ended) {
        audio.currentTime = 0;
    }

    const playPromise = audio.play();

    if (playPromise !== undefined) {

        playPromise
            .then(() => {

                ctx.motorAudioStarted = true;

                console.log(
                    '[Rover Audio] PLAYING'
                );
            })
            .catch((error) => {

                ctx.motorAudioStarted = false;

                console.error(
                    '[Rover Audio] PLAY FAILED:',
                    error
                );
            });

    } else {

        ctx.motorAudioStarted = true;
    }
};


/*
 * Update motor intensity every frame.
 *
 * The complete 3-second MP3 is looped automatically.
 *
 * Speed controls:
 * - volume
 * - playback rate
 */
export const updateRoverAudio = (
    ctx: RoverContext,
    dt: number
): void => {

    const audio = ctx.motorAudio;

    if (!audio) {
        return;
    }


    // =========================================================
    // SPEED
    // =========================================================

    const absoluteSpeed =
        Math.abs(ctx.currentSpeed);

    const maxSpeed =
        Math.max(
            ctx.data.maxSpeed,
            0.001
        );


    /*
     * Convert current speed into 0 -> 1.
     */
    let speedRatio =
        absoluteSpeed / maxSpeed;

    speedRatio = Math.max(
        0,
        Math.min(
            speedRatio,
            1
        )
    );


    /*
     * Tiny dead-zone.
     */
    if (absoluteSpeed < 0.05) {
        speedRatio = 0;
    }


    // =========================================================
    // VOLUME
    // =========================================================

    let targetVolume =
        Math.pow(
            speedRatio,
            0.7
        ) *
        ctx.data.motorAudioMaxVolume;


    /*
     * Reverse slightly quieter.
     */
    if (ctx.currentSpeed < 0) {
        targetVolume *= 0.85;
    }


    // =========================================================
    // STEERING LOAD
    // =========================================================

    const steering =
        (ctx.keys.d ? 1 : 0) -
        (ctx.keys.a ? 1 : 0);


    if (
        steering !== 0 &&
        absoluteSpeed > 0.05
    ) {
        targetVolume *= 1.08;
    }


    /*
     * Prevent going above configured maximum.
     */
    targetVolume =
        Math.min(
            targetVolume,
            ctx.data.motorAudioMaxVolume
        );


    // =========================================================
    // SMOOTH VOLUME
    // =========================================================

    const volumeAlpha =
        1 -
        Math.exp(
            -ctx.data.motorAudioVolumeSmooth *
            dt
        );


    audio.volume +=
        (
            targetVolume -
            audio.volume
        ) *
        volumeAlpha;


    // =========================================================
    // PLAYBACK RATE
    // =========================================================

    let targetPlaybackRate =
        ctx.data.motorAudioMinPlaybackRate +
        (
            ctx.data.motorAudioMaxPlaybackRate -
            ctx.data.motorAudioMinPlaybackRate
        ) *
        speedRatio;


    /*
     * Reverse slightly lower.
     */
    if (ctx.currentSpeed < 0) {
        targetPlaybackRate *= 0.92;
    }


    /*
     * Slight extra load while steering.
     */
    if (
        steering !== 0 &&
        absoluteSpeed > 0.05
    ) {
        targetPlaybackRate *= 1.03;
    }


    /*
     * Safety clamp.
     */
    targetPlaybackRate =
        Math.max(
            0.5,
            Math.min(
                targetPlaybackRate,
                2
            )
        );


    // =========================================================
    // SMOOTH PLAYBACK RATE
    // =========================================================

    const playbackAlpha =
        1 -
        Math.exp(
            -ctx.data.motorAudioPlaybackSmooth *
            dt
        );


    audio.playbackRate +=
        (
            targetPlaybackRate -
            audio.playbackRate
        ) *
        playbackAlpha;


    // =========================================================
    // STOP / FADE
    // =========================================================

    if (speedRatio === 0) {

        /*
         * Fade audio down smoothly.
         */
        if (audio.volume < 0.005) {

            audio.volume = 0;

            if (!audio.paused) {
                audio.pause();
            }

            ctx.motorAudioStarted = false;
        }
    }
};


/*
 * Cleanup.
 */
export const removeRoverAudio = (
    ctx: RoverContext
): void => {

    if (!ctx.motorAudio) {
        return;
    }

    try {
        ctx.motorAudio.pause();
        ctx.motorAudio.currentTime = 0;
        ctx.motorAudio.volume = 0;
        ctx.motorAudio.src = '';
    } catch {
        // Ignore cleanup errors.
    }

    ctx.motorAudio = null;
    ctx.motorAudioStarted = false;
};