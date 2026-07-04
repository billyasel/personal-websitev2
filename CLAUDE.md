# CLAUDE.md — Voxel Personal Site

## What this project is
A personal website rendered as a small, fixed voxel diorama (Minecraft-inspired, not a Minecraft clone) that visitors explore and click around in. Each "zone" of the build represents a facet of the person's life/work. Clicking an object opens a content panel with real bio/project info. No infinite world, no chunk loading, no survival mechanics — this is a stylized, curated scene, not a game engine.

## Tech stack (do not deviate without asking)
- Vite + React + TypeScript
- `@react-three/fiber` for the Three.js scene
- `@react-three/drei` for camera controls, helpers (Html, useGLTF if needed, etc.)
- Zustand (or React context, keep it simple) for scene/UI state — which zone is active, which object is hovered/selected
- Tailwind for the 2D UI layer (content panels, nav, loading screen)
- No backend. Content lives in a typed local data file (`src/content/zones.ts`), not a CMS.

## Non-negotiables
- **Lean into the voxel/blocky aesthetic.** The whole point is Minecraft-style nostalgia — cubic blocks, chunky proportions, that blocky-pixel look. Textures should be original art (hand-authored or generated to match the reference image), not files ripped from the actual game.
- **Texture/art style comes from a reference image.** A reference photo/screenshot will be provided showing the target look (color palette, block texture style, level of detail, lighting mood). Match that reference closely. If no reference has been provided yet, stop and ask for it before building final textures; placeholder flat-color blocks are fine to build ahead of that.
- **InstancedMesh for repeated blocks.** Never render one `<mesh>` per block for terrain/grass/walls. Group by material and instance them.
- **Raycast-based interaction.** Interactive objects are detected via raycasting from camera/pointer, not per-object DOM overlays. On hover: outline/highlight + cursor change. On click: open a content panel (React UI, not embedded in the 3D scene).
- **Mobile-safe controls.** (Updated 2026-07-03, owner's call.) On desktop (fine pointer) the default is first-person walk mode (`PointerLockControls` + WASD/arrows + simple AABB collision), with an orbit-view toggle in the nav. On touch devices the default is — and stays — orbit/pan (drei `OrbitControls`, restricted polar angle so you can't flip under the ground); walk mode is never offered there since there's no keyboard.
- **Performance budget.** Target 60fps on a mid laptop and playable framerate on mobile Safari. Keep total triangle count reasonable — flag it if a build choice risks blowing the budget (e.g. per-block meshes, unbaked shadows on everything, huge texture atlases).
- **Accessibility fallback.** If WebGL isn't available or the person prefers reduced motion, fall back to a plain scrollable text/portfolio version of the same content. Don't leave people with a blank canvas.

## File structure
```
src/
  scene/
    Scene.tsx           # top-level canvas, lighting, camera setup
    blocks/              # instanced block components (Ground, Wall, etc.)
    zones/                # one file per zone, composed of blocks + interactables
    Interactable.tsx      # shared raycast/hover/click wrapper component
  content/
    zones.ts             # typed content data — id, title, body, links per interactable
  ui/
    ContentPanel.tsx      # slide-in/modal panel shown on click
    LoadingScreen.tsx
    Nav.tsx                # optional minimap or zone-jump menu
  state/
    sceneStore.ts          # active zone, hovered id, selected id
```

## Content zones (edit this list to match the real person)
Each zone is a small physical area in the scene with 1–3 interactable objects. Example structure — replace with actual content before building:

- **Workshop** — AI/engineering projects. Objects: a terminal/monitor (current build), a workbench (past projects), a bookshelf (writing/technical interests).
- **Trophy shelf / gym corner** — fitness, running, lifting. Objects: a running shoe or medal, a barbell.
- **Community hall** — org/community work (events, sponsorships, talks). Objects: a signpost or banner, a chalkboard.
- **Study** — philosophy, books, film, content creation interests. Objects: a bookshelf, a desk with journal.
- **Front sign / gate** — intro/about, with links to resume, socials, contact.

Keep zones small and walkable/orbitable in under a minute. This is a portfolio, not a game — depth of content matters more than size of world.

**Build order for content panels:** Build the ContentPanel (pop-up) mechanics fully now — open/close animation, layout, close button, responsive/mobile behavior, correct positioning relative to the clicked object. Populate each panel with clearly-marked placeholder copy (`TODO: replace with real content`) rather than waiting on final bio/project text. The goal is that swapping in real content later is a pure edit to `zones.ts` — no component or interaction changes required.

## Verification pass (run before calling any milestone done)
Do this in two passes, same as the design-agent workflow:

1. **Mechanical correctness pass** — via Puppeteer/Playwright: page loads without console errors, canvas mounts, raycasting fires on click (log the hit object), content panel opens/closes correctly, no WebGL context lost, works at 375px width (mobile) and 1440px (desktop), reduced-motion fallback renders.
2. **Aesthetic pass** — reference the frontend-design skill for the 2D UI layer (panels, typography, spacing). For the 3D scene itself, check: consistent color palette across zones, lighting reads clearly (no fully black or blown-out faces), camera default framing actually shows something interesting on load (not a wall of grass), interactable objects are visually distinguishable from decoration (subtle glow/outline on hover is enough).

Do not mark a milestone complete until both passes are clean.

## What to ask before proceeding
If real content (bio text, project descriptions, links, resume) isn't provided, stop and ask rather than inventing biographical claims. Placeholder geometry/layout is fine to build ahead of content; placeholder *facts about the person* are not.

Same rule for visuals: if the texture reference image hasn't been provided yet, build geometry/layout with flat placeholder colors and hold off on final texture work until the reference arrives.