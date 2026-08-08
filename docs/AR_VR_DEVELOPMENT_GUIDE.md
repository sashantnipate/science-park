# AR/VR Development Guide

This document outlines the architecture and developer workflow for adding new AR/VR experiences to the Science Park Project.

## Core Architecture

We treat AR/VR capabilities as a modular, shared feature (`src/features/vr/`). Domain-specific content (like Mars or JWST) lives in its own feature folder and imports the shared VR framework.

### The VR Framework (`src/features/vr`)
Contains generic tools that ANY 3D environment might need:
* **`BaseVRScene`**: The standard `<a-scene>` wrapper. Handles A-Frame script injection, extras loading, and loading state management.
* **`VRLoadingScreen`**: The global loading UI.
* **Custom A-Frame components**: Register feature-specific components from the scene entry point by calling `onAFrameLoad`.
* **Rigs**: Reusable player camera and movement configurations (e.g., `PlayerRig` for ground walking).
* **Developer tools**: `CameraPosDevTool` and `camera-tracker` for reading and copying camera transforms.

For a code-first reference, see [`src/features/vr/README.md`](../src/features/vr/README.md).

## Developer Plan: Adding a New AR/VR Project

If a developer wants to add a separate AR/VR project, follow this plan:

### Step 1: Create the Feature Directory
Create a feature folder such as `src/features/jwst/components/JWSTScene.tsx`.

### Step 2: Utilize the VR Framework
Wrap the new scene with `<BaseVRScene>`. 
Provide loading steps and register feature-specific components through `onAFrameLoad`.

```tsx
import BaseVRScene from '@/features/vr/components/BaseVRScene';
import { registerCameraTracker } from '@/features/vr/aframe-components/camera-tracker';

function registerJWSTComponents(AFRAME: any, THREE: any) {
    registerCameraTracker(AFRAME, THREE);
}

export default function JWSTScene() {
    return (
        <BaseVRScene
            onAFrameLoad={registerJWSTComponents}
            modelSteps={[
                { id: 'stars', label: 'Loading star field' },
                { id: 'ship', label: 'Loading telescope assets' },
            ]}
        >
            {/* Assets go here */}
            {/* Content goes here */}
        </BaseVRScene>
    );
}
```

### Step 3: Implement Custom Physics or Rigs
Unlike Mars which uses `terrain-walker`, JWST is in space.
The developer would create a space rig inside the JWST feature (or add it to the generic VR feature if it's usable elsewhere):
```tsx
// Example rig conceptually
<a-entity id="space-rig" movement-controls="fly: true; speed: 2.0" position="0 0 100">
    <a-entity camera look-controls></a-entity>
</a-entity>
```

### Step 4: Add Domain-Specific Models
Load the JWST `.glb` models, star field skies, and specific lighting directly inside the `JWSTScene`. 
The developer does **not** need to touch Three.js loading managers or `<Script>` tags.

### Step 5: (Optional) Register New A-Frame Components
If JWST requires unique interactions (e.g., opening a solar panel on click):
1. Write the A-Frame component logic in `src/features/vr/aframe-components/` or a feature-local `aframe-components/` folder.
2. Import and register it from the feature's scene entry point with `onAFrameLoad`.
3. Attach the attribute to the `<a-entity>` inside `JWSTScene.tsx`.

## Current Shared Components

### `BaseVRScene`

Use this for all VR scenes that need A-Frame script loading, the global loading overlay, and consistent scene bootstrapping.

Recommended props:

- `modelSteps`: user-facing loading labels.
- `backgroundImage`: loading screen artwork.
- `backgroundColor`: fallback scene background when not in AR mode.
- `fogConfig`: optional A-Frame fog string.
- `rendererConfig`: renderer flags such as color management and antialiasing.
- `embedded`: embed scene into the page instead of using a fullscreen experience.
- `arMode`: enable WebXR-oriented scene setup.
- `onAFrameLoad`: register custom A-Frame components once scripts are ready.

### `PlayerRig`

Use `PlayerRig` when the experience needs a standard first-person camera with movement controls and an optional reticle.

### `CameraPosDevTool`

Use this during feature development when you need to inspect camera transforms quickly and copy them into scene attributes.

### `camera-tracker`

Use this in rigs that need live camera position events. The component emits `camera-transform-update` events and is already used by the Mars feature.

## Practical Notes

- Keep scene entry files client-side.
- Prefer small, feature-specific registries instead of global initialization unless several scenes share the same components.
- Use `modelSteps` to make loading state meaningful to users instead of leaving a blank screen.
- If you add a new shared VR helper, document it in both `src/features/vr/README.md` and this guide.
