# 🚀 Science Park

**Immersive WebXR science environments built with Next.js and A-Frame.**

Science Park is a web-based platform that lets users explore interactive, 3D virtual-reality recreations of real-world scientific locations — starting with the surface of Mars. It runs entirely in the browser using WebXR and requires no app install or VR headset (though headsets are supported).

---

## 🪐 Experiences

### Mars Environment (`/mars-environment`)

Walk the Martian surface alongside NASA's Curiosity Rover.

- **Terrain** — A high-detail GLB landscape model scaled 50× with custom material tinting (`#ffb89e`) and double-sided rendering.
- **Atmosphere** — Exponential fog (`#cf4a27`), a Mars skybox texture, physically correct lighting, and a warm ambient/directional light rig.
- **Curiosity Rover** — Animated GLB model snapped to the terrain surface with slope-aligned orientation via raycasting.
- **Player Movement** — First-person WASD + look controls with a terrain-walker raycaster that locks the camera to the ground surface at a configurable eye height.

> More environments are planned and can be added to the landing page's `experiences` array.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| 3D / VR | [A-Frame 1.7](https://aframe.io/) + [aframe-extras 7.2](https://github.com/c-frame/aframe-extras) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Fonts | Geist Sans & Geist Mono (via `next/font`) |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                        # Landing page — VR experience directory
│   ├── layout.tsx                      # Root layout (fonts, global styles)
│   ├── globals.css                     # Tailwind config & CSS variables
│   └── mars-environment/
│       └── page.tsx                    # Mars scene entry point (dynamic import)
│
├── features/
│   ├── vr/                             # Shared VR infrastructure
│   │   ├── components/
│   │   │   ├── BaseVRScene.tsx         # Reusable A-Frame scene shell (fog, renderer, script loading)
│   │   │   ├── PlayerRig.tsx           # Generic player rig wrapper
│   │   │   ├── VRLoadingScreen.tsx     # Asset loading screen with progress logs
│   │   │   └── CameraPosDevTool.tsx    # Dev overlay for camera position debugging
│   │   ├── hooks/
│   │   │   └── useAFrameLoader.ts      # Hook: script loading + model-ready detection
│   │   └── aframe-components/
│   │       └── camera-tracker.ts       # Tracks and exposes camera world position
│   │
│   └── mars/                           # Mars-specific feature module
│       ├── components/
│       │   ├── MarsScene.tsx           # Full Mars scene composition (lights, terrain, rover, camera)
│       │   └── MarsPlayerRig.tsx       # Mars-tuned player rig with terrain walking
│       ├── aframe-components/
│       │   ├── terrain-walker.ts       # Raycasts downward to lock player Y to terrain surface
│       │   ├── rover-snapper.ts        # Snaps rover to terrain + aligns to slope normal
│       │   ├── debug-terrain.ts        # Applies material overrides to terrain mesh on load
│       │   └── animation-delay-loop.ts # Re-triggers animation-mixer clips after a configurable delay
│       └── registry.ts                # Registers all Mars A-Frame components
│
└── lib/
    └── asset-resolver.ts               # Resolves model paths to /models/* public URLs
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** (or pnpm / yarn)

### Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the experience directory, then click into **Mars Environment**.

### Production Build

```bash
npm run build
npm start
```

---

## 🧩 Adding a New Experience

1. Create a new feature module under `src/features/<name>/`.
2. Build your scene component using `BaseVRScene` from `src/features/vr/`.
3. Add a route at `src/app/<name>/page.tsx` with a dynamic import.
4. Register the experience in the `experiences` array inside `src/app/page.tsx`.

---

## 📄 License

Private project — not licensed for redistribution.
