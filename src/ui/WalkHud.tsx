import { useSceneStore } from '../state/sceneStore'

/** Crosshair + prompts overlaid while in first-person walk mode. */
export function WalkHud() {
  const controlMode = useSceneStore((s) => s.controlMode)
  const pointerLocked = useSceneStore((s) => s.pointerLocked)
  const hoveredId = useSceneStore((s) => s.hoveredId)
  const selectedId = useSceneStore((s) => s.selectedId)

  if (controlMode !== 'walk') return null

  return (
    <>
      {pointerLocked && (
        <div
          aria-hidden
          className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
        >
          {/* Crosshair grows amber when aiming at something clickable. */}
          <div
            className={`h-3 w-3 rotate-45 border-2 transition-all ${
              hoveredId
                ? 'scale-150 border-amber-400 bg-amber-400/40'
                : 'border-white/80 bg-white/10'
            }`}
          />
        </div>
      )}
      {!pointerLocked && !selectedId && (
        <div
          data-testid="walk-hint"
          className="pointer-events-none fixed bottom-8 left-1/2 z-20 -translate-x-1/2 rounded-full border border-stone-700/60 bg-stone-900/85 px-5 py-2.5 font-mono text-xs text-stone-200 shadow-lg backdrop-blur"
        >
          click anywhere to walk · WASD / arrows move · Esc frees the cursor
        </div>
      )}
    </>
  )
}
