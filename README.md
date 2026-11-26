# RIFT RUSH

**BREAK THE LIMIT. OWN THE RIFT.**

A browser-based futuristic anti-gravity racer. Phase 1 is a playable single-player prototype built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei and Rapier.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. Build for production with `npm run build`.

## Controls

- **W / ↑** accelerate
- **S / ↓** brake / reverse
- **A / ←** steer left
- **D / →** steer right
- **Shift** nitro overdrive
- **Esc** pause / resume

Use the Play button to enter the Neon District practice circuit. The Pause menu can resume or return to the main menu.

## Phase 1 scope

- Futuristic menu and responsive racing HUD
- Procedurally composed Neon District circuit and city skyline
- Original blue hovercraft assembled from Three.js geometry
- Rapier-backed kinematic vehicle body and smooth third-person chase camera
- Throttle, braking, steering, nitro and pause controls

## Architecture

- `src/App.tsx` — menu, game state, HUD, track, city and vehicle scene
- `src/styles.css` — responsive visual system
- `src/main.tsx` — React entry point

The game is a first playable prototype; online multiplayer and progression are intentionally out of Phase 1.
