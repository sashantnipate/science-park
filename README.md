# 🚀 Science Park

**Immersive WebXR science environments built with Next.js and A-Frame.**

Science Park is a browser-based, virtual-reality platform that allows users to explore interactive, 3D reconstructions of scientific environments. It runs entirely in the browser using WebXR—no app installation or VR headset is required, though headsets are supported.

| | | |
|:---:|:---:|:---:|
| ![Mars](./public/models/mars/mars-env-loading-image.png) | ![Moon](./public/models/moon/moon-env-loading.png) | ![Solar Eclipse](./public/models/solar-eclipse/solar-elipse-env-loading.png) |
| Mars Environment | Moon Environment | Solar Eclipse |

---

## 🪐 Experiences

### Mars Environment (`/mars-environment`)

Walk the Martian surface alongside NASA's Curiosity Rover.

![Mars Environment](./public/models/mars/mars-env-loading-image.png)

- **Terrain** — A high-detail GLB landscape model scaled 50× with custom material tinting (`#ffb89e`) and double-sided rendering.
- **Atmosphere** — Exponential fog (`#cf4a27`), a Mars skybox texture, physically correct lighting, and a warm ambient/directional light rig.
- **Curiosity Rover** — Animated GLB model snapped to the terrain surface with slope-aligned orientation via raycasting.
- **Player Movement** — First-person WASD + look controls with a terrain-walker raycaster that locks the camera to the ground surface at a configurable eye height.

### Moon Environment (`/moon-environment`)

Experience the stark, vacuum environment of the lunar surface.

![Moon Environment](./public/models/moon/moon-env-loading.png)

- **Terrain** — A detailed lunar terrain environment with corresponding lighting and atmospheric configuration.
- **Atmosphere** — Vacuum-like stark black sky with high-contrast lighting simulating the sun unfiltered by an atmosphere.
- **Models** — Includes custom moon-specific objects requiring specialized material adjustments and alignment clamps.
- **Player Movement** — First-person controls adapted for lunar walking experiences, utilizing the shared terrain-walker mechanics combined with specialized moon clamps.

> More environments are planned and can be added to the landing page's `experiences` array.

### Solar Eclipse (`/solar-eclipse`)

Witness a total solar eclipse from the lunar surface — or float freely through space.

![Solar Eclipse](./public/models/solar-eclipse/solar-elipse-env-loading.png)

- **Eclipse Mechanics** — Custom `eclipse-studio` A-Frame component that tracks the moon's world position against the sun and dynamically shifts the sky colour as the moon enters alignment, producing realistic umbra darkening.
- **Diamond-Ring Flare** — A flare sphere near the sun's limb fades in precisely when the moon's x-offset is between 2–18 units, recreating the "diamond ring" effect.
- **Dual Camera System** — Two switchable cameras: a **sidewise space view** (free-fly, WASD + look controls) and a **ground surface POV** (locked, observer-level). Toggle button is pinned to the bottom-left corner.
- **Textures** — All textures (sun lava, moon surface, earth atmosphere) loaded from jsDelivr CDN with CORS headers.
- **Dev Tooling** — `CameraPosDevTool` overlay (dev mode only) shows live camera position/rotation and a copy-to-clipboard button for rapid camera tuning.

> More environments are planned and can be added to the landing page's `experiences` array.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| 3D / VR | [A-Frame](https://aframe.io/) + [aframe-extras](https://github.com/c-frame/aframe-extras) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Fonts | Geist Sans & Geist Mono (via `next/font`) |

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── page.tsx                        # Landing page — VR experience directory
│   ├── layout.tsx                      # Root layout (fonts, global styles)
│   ├── globals.css                     # Tailwind config & CSS variables
│   ├── mars-environment/
│   │   └── page.tsx                    # Mars scene entry point
│   ├── moon-environment/
│   │   └── page.tsx                    # Moon scene entry point
│   ├── solar-eclipse/
│   │   └── page.tsx                    # Solar Eclipse scene entry point
│   ├── sign-in/
│   │   └── page.tsx                    # Authentication sign-in page
│   └── sign-up/
│       └── page.tsx                    # Authentication sign-up page
│
├── features/
│   ├── vr/                             # Shared VR infrastructure
│   │   ├── components/                 # Scene shells, players, and loading screens
│   │   ├── hooks/                      # Asset loading hooks
│   │   └── aframe-components/          # Generic A-Frame extensions (e.g. tracking)
│   │
│   ├── mars/                           # Mars-specific feature module
│   │   ├── components/                 # Components specific to the Mars experience
│   │   ├── aframe-components/          # Mars-specific A-Frame scripts (rover, walker)
│   │   └── registry.ts                 # Mars A-Frame component registry
│   │
│   ├── moon/                           # Moon-specific feature module
│   │   ├── components/                 # Components specific to the Moon experience
│   │   ├── aframe-components/          # Moon scripts (materials, clamping, terrain)
│   │   └── registry.ts                 # Moon A-Frame component registry
│   │
│   └── solar-eclipse/                  # Solar Eclipse feature module
│       ├── components/                 # SolarEclipseScene component
│       └── registry.ts                 # eclipse-studio A-Frame component registry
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

Open [http://localhost:3000](http://localhost:3000) to see the experience directory, then click into **Mars Environment**, **Moon Environment**, or **Solar Eclipse**.

### Production Build

```bash
npm run build
npm start
```

---

## 🧩 Adding a New Experience

1. Create a new feature module under `src/features/<name>/`.
2. Build your scene component using `BaseVRScene` from `src/features/vr/`.
3. Add a route at `src/app/<name>-environment/page.tsx` with a dynamic import.
4. Register the experience in the `experiences` array inside `src/app/page.tsx`.

---

## 📄 License

Private project — not licensed for redistribution.
