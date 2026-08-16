import 'react';


declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'a-scene': any;
            'a-assets': any;
            'a-asset-item': any;
            'a-sky': any;
            'a-plane': any;
            'a-entity': any;
            'a-ring': any;
            'a-cylinder': any;
            [elemName: string]: any;
        }
    }
}

declare global {
    interface Window {
        AFRAME: any;
        THREE: any;
    }
}

export { };