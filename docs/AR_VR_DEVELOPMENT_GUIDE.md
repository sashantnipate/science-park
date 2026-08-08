# AR/VR Development Guide

This document outlines the architecture and developer workflow for adding new AR/VR experiences (such as the James Webb Space Telescope explorer, Moon base, etc.) to the Science Park Project.

## Core Architecture

We treat AR/VR capabilities as a modular, shared feature (`src/features/vr/`). Domain-specific content (like Mars or JWST) lives in its own feature folder and imports the shared VR framework.

### The VR Framework (`src/features/vr`)
Contains generic tools that ANY 3D environment might need:
* **`BaseVRScene`**: The standard `<a-scene>` wrapper. Handles A-Frame script injection, lighting configuration, and loading state management.
* **`VRLoadingScreen`**: The global loading UI.
* **Component Registry**: Safely registers custom A-Frame components (like movement, snapping, or advanced shaders) globally on app start.
* **Rigs**: Reusable player camera and movement configurations (e.g., `PlayerRig` for ground walking).

## Developer Plan: Adding a New AR/VR Project (Example: JWST)

If a developer wants to add a totally separate James Webb Space Telescope project, here is the exact plan they follow:

### Step 1: Create the Feature Directory
Create `src/features/jwst/components/JWSTScene.tsx`.

### Step 2: Utilize the VR Framework
Wrap the new scene with `<BaseVRScene>`. 
Provide a custom title for the loading screen via props.

```tsx
import BaseVRScene from '@/features/vr/components/BaseVRScene';

export default function JWSTScene() {
    return (
        <BaseVRScene title="James Webb Telescope Loading">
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
1. Write the A-Frame component logic in `src/features/vr/aframe-components/`.
2. Import and add it to `src/features/vr/registry.ts`.
3. Attach the attribute to the `<a-entity>` inside `JWSTScene.tsx`.
