import { ZONE_ORDER, ZONES, type ZoneId } from '../content/zones'
import { isCoarsePointer, useSceneStore } from '../state/sceneStore'

interface NavProps {
  onShowTextVersion: () => void
}

/** Zone-jump menu, walk/orbit toggle, and text-version escape hatch. */
export function Nav({ onShowTextVersion }: NavProps) {
  const focusZone = useSceneStore((s) => s.focusZone)
  const controlMode = useSceneStore((s) => s.controlMode)
  const setControlMode = useSceneStore((s) => s.setControlMode)
  const setFocusZone = useSceneStore((s) => s.setFocusZone)
  const setTeleport = useSceneStore((s) => s.setTeleport)
  const select = useSceneStore((s) => s.select)
  // No keyboard on touch-first devices, so walking isn't offered there.
  const walkAvailable = !isCoarsePointer()

  const goToZone = (id: ZoneId) => {
    select(null)
    const { camera } = ZONES[id]
    if (controlMode === 'walk') {
      // Teleport: stand a few blocks back from the zone's focus point,
      // along the same sightline the orbit preset uses.
      const dx = camera.position[0] - camera.target[0]
      const dz = camera.position[2] - camera.target[2]
      const len = Math.hypot(dx, dz) || 1
      setTeleport({
        pos: [camera.target[0] + (dx / len) * 5.5, camera.target[2] + (dz / len) * 5.5],
        look: [camera.target[0], camera.target[2]],
      })
    } else {
      setFocusZone(id)
    }
  }

  return (
    <nav className="pointer-events-none fixed left-3 top-3 z-20 flex flex-col gap-2 sm:left-4 sm:top-4">
      <div className="pointer-events-auto rounded-xl border border-stone-700/60 bg-stone-900/85 px-4 py-3 shadow-lg backdrop-blur">
        <p className="font-mono text-sm font-bold tracking-wide text-stone-100">Billy Asel</p>
        <p className="mt-0.5 font-mono text-[11px] text-stone-400">
          {controlMode === 'walk'
            ? 'walk up to the glowing markers'
            : 'click the glowing markers to explore'}
        </p>
      </div>
      <div className="pointer-events-auto flex flex-wrap gap-1.5 sm:flex-col">
        {ZONE_ORDER.map((id) => (
          <button
            key={id}
            onClick={() => goToZone(id)}
            className={`rounded-lg border px-3 py-1.5 text-left font-mono text-xs shadow transition-colors backdrop-blur
              ${
                focusZone === id
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-stone-700/60 bg-stone-900/80 text-stone-300 hover:border-amber-400/70 hover:text-amber-200'
              }`}
          >
            {ZONES[id].name}
          </button>
        ))}
        {walkAvailable && (
          <button
            onClick={() => setControlMode(controlMode === 'walk' ? 'orbit' : 'walk')}
            className="rounded-lg border border-stone-700/60 bg-stone-900/80 px-3 py-1.5 text-left font-mono text-xs text-stone-300 shadow backdrop-blur transition-colors hover:border-amber-400/70 hover:text-amber-200"
          >
            {controlMode === 'walk' ? '◇ Orbit view' : '◆ Walk mode'}
          </button>
        )}
        <button
          onClick={onShowTextVersion}
          className="rounded-lg border border-stone-700/60 bg-stone-900/80 px-3 py-1.5 text-left font-mono text-xs text-stone-400 shadow backdrop-blur transition-colors hover:border-amber-400/70 hover:text-amber-200"
        >
          Text version
        </button>
      </div>
    </nav>
  )
}
