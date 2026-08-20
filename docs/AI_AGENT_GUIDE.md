# Science Park - AI Agent Integration Guide

Welcome AI Assistant. This documentation highlights the strict technical rules, limitations, and architectural paradigms of the Science Park codebase. Review these guidelines to avoid compilation failures and structural regressions.

---

## 🏗️ Technical Stack & Boundaries

1. **Host Framework**: Next.js App Router.
2. **WebGL Core**: A-Frame library loaded locally from NPM.
3. **Execution Context**: Client-only. A-Frame interacts directly with browser variables (`window`, `navigator`, `document`, and custom canvas tags).

### 🚨 Critical Anti-Patterns

> [!CAUTION]
> **Hydration & SSR Failures**:
> A-Frame requires browser contexts. Importing components or invoking A-Frame bindings globally will crash Next.js compiles.

- **Rule 1**: Always declare `'use client';` at the top of feature scene and asset files.
- **Rule 2**: App Router files under `src/app/<name>-environment/page.tsx` must dynamically import the corresponding feature scene with `ssr: false`:
  ```tsx
  'use client';
  import dynamic from 'next/dynamic';

  const MarsScene = dynamic(() => import('@/features/mars/components/MarsScene'), {
    ssr: false,
  });

  export default function Page() {
    return <MarsScene />;
  }
  ```
- **Rule 3**: Do not registration components in the global outer scope of files! All calls to `AFRAME.registerComponent` must occur inside the `onAFrameLoad` callback passed to `<BaseVRScene>`:
  ```tsx
  // GOOD: Registering local component inside BaseVRScene boundary
  const registerCustomTools = (AFRAME: any, THREE: any) => {
    AFRAME.registerComponent('custom-element', {
      init: function() { ... }
    });
  };
  ```

---

## 🎨 Component Layout & Styling Limits

- **Inside the 3D Canvas**: Do not apply Tailwind CSS classes or CSS attributes to HTML element tags like `<a-entity>`, `<a-box>`, or `<a-sky>`. Position and visual attributes must be controlled strictly via spatial entity strings:
  ```html
  <!-- Correct: Using inline attribute vectors -->
  <a-entity position="0 2 -3" material="color: #cf4a27; metalness: 0.8" />
  ```
- **Outside HUD Overlays**: Absolute layout components (e.g. `CameraPosDevTool` or loading masks) sit on top of the viewport canvas. These use Tailwind CSS v4 styling. Maintain the premium, glassmorphic layout using high-detail HSL ranges (`#` values) and backdrop blur configurations:
  ```html
  <div className="fixed top-4 left-4 z-50 bg-black/80 backdrop-blur-md border border-zinc-700 p-3" />
  ```

---

## ⚙️ Compilation & Verification Flow

Before completing any task, execute this validation run:
1. **Production Build**: Execute `npm run build` to verify zero Next.js hydration or client/server compilation errors are introduced.
2. **Link Compliance**: Ensure all relative file paths (e.g., links to `./docs/DEVELOPER_GUIDE.md` or local GLB assets in `/models/`) resolved cleanly.
