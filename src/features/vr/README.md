# VR Feature Guide

This folder contains the shared A-Frame / VR building blocks used by the project.
Use these components when building a VR scene so the loading flow, camera controls, and developer tooling stay consistent across experiences.

## What lives here

- [`components/BaseVRScene.tsx`](./components/BaseVRScene.tsx): shared `<a-scene>` wrapper that loads A-Frame and A-Frame Extras, shows the loading screen, and renders children only after scripts are ready.
- [`components/PlayerRig.tsx`](./components/PlayerRig.tsx): reusable first-person player rig with movement controls and an optional reticle.
- [`components/CameraPosDevTool.tsx`](./components/CameraPosDevTool.tsx): developer HUD for reading and copying the current camera transform.
- [`components/VRLoadingScreen.tsx`](./components/VRLoadingScreen.tsx): full-screen loading overlay used while A-Frame and scene steps initialize.
- [`hooks/useAFrameLoader.ts`](./hooks/useAFrameLoader.ts): step-based loading state helper used by `BaseVRScene`.
- [`aframe-components/camera-tracker.ts`](./aframe-components/camera-tracker.ts): custom A-Frame component that emits camera position and rotation updates.

## Recommended usage

Most VR scenes should follow this pattern:

1. Register any custom A-Frame components from the feature entry point.
2. Wrap scene content in `BaseVRScene`.
3. Add a rig component such as `PlayerRig` or a feature-specific rig.
4. Use `modelSteps` to describe loading progress in the UI.
5. Use `onAFrameLoad` to register custom A-Frame components before scene interaction starts.

### Example

```tsx
'use client';

import BaseVRScene from '@/features/vr/components/BaseVRScene';
import PlayerRig from '@/features/vr/components/PlayerRig';
import { registerCameraTracker } from '@/features/vr/aframe-components/camera-tracker';

function registerSceneComponents(AFRAME: any, THREE: any) {
  registerCameraTracker(AFRAME, THREE);
}

export default function ExampleScene() {
  return (
    <BaseVRScene
      backgroundColor="#050505"
      backgroundImage="/images/loading.png"
      modelSteps={[
        { id: 'sky', label: 'Loading sky' },
        { id: 'terrain', label: 'Loading terrain' },
        { id: 'player', label: 'Spawning player' },
      ]}
      onAFrameLoad={registerSceneComponents}
    >
      <a-assets timeout="120000">
        <img id="skyTex" src="/images/sky.png" alt="Sky" />
      </a-assets>

      <a-sky src="#skyTex" />
      <PlayerRig />
    </BaseVRScene>
  );
}
```

## `BaseVRScene` props

- `children`: scene content rendered inside `<a-scene>`.
- `modelSteps`: ordered list of loading labels shown in the loading UI.
- `backgroundColor`: fallback scene background color when `arMode` is disabled.
- `fogConfig`: optional A-Frame fog string, or `false` to disable it.
- `rendererConfig`: A-Frame renderer configuration string.
- `embedded`: renders the scene in embedded mode.
- `arMode`: toggles WebXR configuration for VR/AR-style presentation.
- `onAFrameLoad`: callback fired after A-Frame and `THREE` are available.
- `backgroundImage`: optional loading screen background image.

Note: `title` exists on the TypeScript prop interface today, but it is not used by the current implementation.

## `PlayerRig` props

- `position`: player spawn position. Default: `0 1.6 0`.
- `children`: optional custom camera child content.
- `fly`: enables free-flight movement.
- `speed`: movement speed.
- `near`: camera near clipping plane.
- `far`: camera far clipping plane.
- `showReticle`: renders a simple reticle when no custom children are provided.
- `reticleColor`: color of the reticle.

## `useAFrameLoader`

`useAFrameLoader(aframeLoaded, modelSteps, onAFrameLoad)` manages the staged loading UI.

- If `modelSteps` is provided, the first step starts in `loading` and the rest are `pending`.
- Steps advance automatically every 2.5 seconds.
- When all steps are marked `done`, the loading screen dismisses after a short delay.
- `onAFrameLoad` is called once A-Frame and `THREE` are available in `window`.

## `camera-tracker`

`registerCameraTracker(AFRAME, THREE)` registers a custom A-Frame component named `camera-tracker`.
Attach it to a camera entity to emit `camera-transform-update` events containing:

- `position`: formatted world position string
- `rotation`: formatted Euler rotation string
- `rawPos`: live `THREE.Vector3` world position

The component is throttled to roughly 10 updates per second so the React HUD stays responsive.

## Developer notes

- Keep VR scene files client-side only. These components rely on `window`, `document`, and browser-only A-Frame scripts.
- Prefer registering feature-specific A-Frame components once inside the scene entry point.
- Use stable `id` values in `modelSteps`; the loading screen uses them as React keys.
- If you need a custom player rig for a feature, build it in that feature folder and reuse `BaseVRScene` for script loading and loading state.

