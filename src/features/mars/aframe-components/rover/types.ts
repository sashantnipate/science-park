export interface RoverContext {
    el: any;
    data: any;
    THREE: any;
    AFRAME: any;

    // State
    isNear: boolean;
    isDriving: boolean;
    holdTimer: any;
    uiEntity: any;

    // Camera
    camRigEl: any;
    driveCamEl: any;

    // Movement
    currentSpeed: number;
    headingYaw: number;

    // Animation
    animationMixer: any;
    animationActions: any[];

    // Wheels
    wheels: any[];

    // Visual Rover Flip
    visualFlipApplied: boolean;
    visualFlipRadians: number;

    // Input Keys
    keys: {
        w: boolean;
        s: boolean;
        a: boolean;
        d: boolean;
    };

    onKeyDown: (event: KeyboardEvent) => void;
    onKeyUp: (event: KeyboardEvent) => void;

    // Terrain Raycaster & Vectors
    raycaster: any;
    rayOrigin: any;
    down: any;
    worldUp: any;

    // Movement Vectors
    baseForward: any;
    forwardVector: any;
    projectedForward: any;

    // Rover Orientation Vectors
    roverUp: any;
    roverRight: any;
    roverLocalZ: any;
    rotationMatrix: any;
    targetQuaternion: any;

    // Camera Helper Vectors/Matrix
    cameraDesired: any;
    cameraLookTarget: any;
    cameraWorldPosition: any;
    cameraLookMatrix: any;
    cameraTargetQuaternion: any;

    // =================================================
    // ROVER AUDIO
    // =================================================

    motorAudio: HTMLAudioElement | null;
    motorAudioStarted: boolean;

    // Shared Methods
    enterRoverMode: () => void;
    setupUI: () => void;
}