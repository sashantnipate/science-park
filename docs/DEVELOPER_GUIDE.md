# Science Park - Developer Guide

This guide is designed for developers who want to understand, build, and extend the Science Park WebXR environment.

---

## 🏗️ Project Architecture & Setup

Science Park is a browser-enabled virtual and augmented reality sandbox built on **Next.js (App Router)** and **A-Frame** loaded dynamically.

### Local Initialization

```bash
# Install dependencies
npm install

# Run hot-reloaded local development server
npm run dev

# Compile production bundle
npm run build

# Start production server
npm run start
```

### File Hierarchy & Layout

- `src/app/`: Next.js App Router pages (e.g. `/mars-environment`, `/moon-environment`, `/solar-eclipse`). WebXR experiences dynamically import client scenes here.
- `src/features/`: Contains feature modules.
  - `vr/`: Shared modular WebXR framework wrapper components, custom hooks, and tracker utilities.
  - `<name>/` (e.g. `mars/`, `moon/`): Custom components, styling logic, texture maps, or A-Frame registries dedicated to that experience.
- `src/lib/asset-resolver.ts`: Core helper to resolve local path names into static public urls.
- `public/`: Hosts static local assets (models like `.glb`, local sky textures, loaders). Organized by environment directory (e.g., `public/models/mars/`).

---

## 🎨 Asset Resolution & Custom CDNs

The project allows loading assets from both local public pathways or external CDN servers:

### Local Assets
Place `.glb` models, sky textures, and textures inside `public/models/<name>/`. Use the `asset-resolver` to import them:
```ts
import { resolveAssetPath } from '@/lib/asset-resolver';
const roverModelUrl = resolveAssetPath('mars/nasa_curiosity_clean.glb');
```

### External CDNs (e.g., jsDelivr)
External asset CDNs can be used to load image textures or custom GLB shapes.
When querying external assets, ensure appropriate **CORS headers** are applied (e.g., in `solar-eclipse`, CDN items are initialized with cross-origin headers to prevent canvas drawing block warnings).
Example configuration for an A-Frame element fetching from a CDN:
```html
<a-sky src="https://cdn.jsdelivr.net/gh/.../sky.jpg" crossOrigin="anonymous"></a-sky>
```

---

## 🧩 Components API & Props Reference

The shared WebXR framework is exposed inside `src/features/vr/components/`.

### 1. `BaseVRScene`
Standard wrapper tag that loads A-Frame and `aframe-extras` dynamically on the client, provides the loading screen overlay, and compiles the `<a-scene>` shell.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | *Required* | React nodes to render inside the `<a-scene>`. |
| `modelSteps` | `ModelStepInput[]` | `undefined` | Custom step structures to feed to the progressive loading overlay. Pattern: `{ id: string, label: string }`. |
| `backgroundColor` | `string` | `'#000000'` | Background color hex of A-Frame scene fallback. |
| `fogConfig` | `string \| false` | `false` | A-Frame scene fog configuration string (e.g., `'type: exponential; color: #cf4a27; density: 0.05'`). |
| `rendererConfig` | `string` | `'colorManagement: true; antialias: true'` | Standard WebGL renderer flags. |
| `embedded` | `boolean` | `false` | Displays the scene embedded in a local viewport boundary instead of fullscreen. |
| `arMode` | `boolean` | `false` | Configures WebXR parameters for pass-through AR devices. |
| `backgroundImage` | `string` | `undefined` | Background asset of loading screen card. |
| `onAFrameLoad` | `(AFRAME: any, THREE: any) => void` | `undefined` | Initialization hook to register custom A-Frame scripts and primitives before rendering begins. |

### 2. `PlayerRig`
The standard rig component for user movement. Handles WASD + mouse-look for desktop development, hand controller tracking for VR headsets, and touch layouts for mobile.

| Prop | Type | Default | Description |
|---|---|---|---|
| `position` | `string` | `'0 1.6 0'` | Spawn location coordinate vector string (`'X Y Z'`). |
| `rotation` | `string` | `undefined` | Initial camera rotation vector string (`'X Y Z'`). |
| `fly` | `boolean` | `false` | Allows free-flight floatation movement along looking vector. |
| `speed` | `number` | `1.5` | Locomotion acceleration speed. |
| `near` | `number` | `0.1` | Near viewport clipping plane of look camera. |
| `far` | `number` | `1000` | Far viewport clipping plane of look camera. |
| `showReticle` | `boolean` | `true` | Embeds a centered targeting ring. |
| `reticleColor` | `string` | `'#ffffff'` | Color of targeting ring. |
| `movementControls` | `string` | `undefined` | Raw override string parsed directly to the `movement-controls` component. |
| `extraRigAttributes` | `Record<string, string>` | `{}` | Custom key-value pairs added to the wrapper rig tag `<a-entity id="rig">`. |
| `extraCameraAttributes` | `Record<string, string>` | `{}` | Custom key-value pairs added to the inner `<a-entity camera>` tag. |

### 3. `CameraPosDevTool`
Renders an absolute HTML overlay showing the current developer camera coordinates (position and rotation) and provides a "Copy Attr" utility to easily paste coordinate values into your React markup. Works in tandem with custom component `camera-tracker`.

### 4. `VRLoadingScreen`
The fullscreen loading canvas interface. Automatically processes an array of progressive logs and advances/dismisses based on `useAFrameLoader` state hook.

---

## 🛠️ Step-by-Step Experience Scaffolding

To create a new experience (e.g. `mars-exploration`):

### 1. Structure Public Assets
Add your models to `public/models/mars/` or configure an external CDN.

### 2. Formulate Feature Component
Create `src/features/mars/components/MarsScene.tsx`:
```tsx
'use client';

import BaseVRScene from '@/features/vr/components/BaseVRScene';
import PlayerRig from '@/features/vr/components/PlayerRig';

export default function MarsScene() {
  return (
    <BaseVRScene
      backgroundColor="#cf4a27"
      modelSteps={[{ id: 'terrain', label: 'Resolving Martian valley model...' }]}
    >
      <PlayerRig position="0 1.6 0" />
      {/* Models / Entites go here */}
    </BaseVRScene>
  );
}
```

### 3. Setup Layout Page
Create `src/app/mars-environment/page.tsx` importing the Feature scene:
```tsx
'use client';
import dynamic from 'next/dynamic';

const MarsScene = dynamic(() => import('@/features/mars/components/MarsScene'), {
  ssr: false,
});

export default function MarsPage() {
  return <MarsScene />;
}
```

### 4. Direct Entry Index
Add your new environment option inside the `experiences` array of `src/app/page.tsx`.
