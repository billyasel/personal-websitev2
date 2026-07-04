import * as THREE from 'three'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useSceneStore } from '../state/sceneStore'

// Arcane-purple hover treatment: soft emissive glow + swirling particles.
// There are deliberately no idle markers — finding the clickable objects is
// part of exploring (and leaves room for easter eggs).
const GLOW = '#a855f7'
const PARTICLE_COUNT = 26

/**
 * Live registry of mounted interactable groups. WalkControls raycasts
 * against this instead of a one-time scene scan — interactables inside
 * <Suspense> mount after texture load, which a mount-time scan would miss.
 */
export const interactableRegistry = new Set<THREE.Object3D>()

interface Bounds {
  center: THREE.Vector3
  size: THREE.Vector3
}

// The swirl builds up over ~2s from a small ring at the object's base to a
// full envelope (still clickable the whole time).
const RAMP_SECONDS = 2

/** Purple motes orbiting and rising around the hovered object. */
function HoverParticles({ bounds, t0 }: { bounds: Bounds; t0: React.RefObject<number | null> }) {
  const points = useRef<THREE.Points>(null!)
  const positions = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const progress = Math.min(1, (t - (t0.current ?? t)) / RAMP_SECONDS)
    const radius =
      (Math.max(bounds.size.x, bounds.size.z) / 2 + 0.25) * (0.45 + 0.55 * progress)
    const height = (Math.max(bounds.size.y, 0.8) + 0.35) * Math.max(0.2, progress)
    const baseY = bounds.center.y - (Math.max(bounds.size.y, 0.8) + 0.35) / 2
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const golden = i * 2.399963
      const angle = t * (0.9 + (i % 5) * 0.22) + golden
      const rise = (t * 0.22 + i / PARTICLE_COUNT) % 1
      const r = radius * (0.82 + 0.18 * Math.sin(t * 1.7 + golden))
      positions[i * 3] = bounds.center.x + Math.cos(angle) * r
      positions[i * 3 + 1] = baseY + rise * height
      positions[i * 3 + 2] = bounds.center.z + Math.sin(angle) * r
    }
    points.current.geometry.attributes.position.needsUpdate = true
    const mat = points.current.material as THREE.PointsMaterial
    mat.opacity = 0.85 * (0.25 + 0.75 * progress)
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={GLOW}
        size={0.1}
        sizeAttenuation
        transparent
        opacity={0.85}
        depthWrite={false}
      />
    </points>
  )
}

interface InteractableProps {
  /** Content id — must match an entry in src/content/zones.ts. */
  id: string
  children: ReactNode
  position?: [number, number, number]
}

/**
 * Shared raycast/hover/click wrapper. Wrap any group of meshes:
 * - hover (pointer or walk-mode crosshair) -> purple glow + swirl + cursor
 * - click (not a drag) -> opens the content panel for `id`
 */
export function Interactable({ id, children, position }: InteractableProps) {
  const group = useRef<THREE.Group>(null!)
  const hovered = useSceneStore((s) => s.hoveredId === id)
  const selected = useSceneStore((s) => s.selectedId === id)
  const setHovered = useSceneStore((s) => s.setHovered)
  const select = useSceneStore((s) => s.select)
  const [bounds, setBounds] = useState<Bounds | null>(null)
  const hoverT0 = useRef<number | null>(null)

  useEffect(() => {
    const obj = group.current
    interactableRegistry.add(obj)
    return () => {
      interactableRegistry.delete(obj)
    }
  }, [])

  // Measure once, on first hover, before the particles mount.
  useEffect(() => {
    if (!hovered) {
      hoverT0.current = null
      return
    }
    if (bounds) return
    const box = new THREE.Box3().setFromObject(group.current)
    const center = group.current.worldToLocal(box.getCenter(new THREE.Vector3()))
    setBounds({ center, size: box.getSize(new THREE.Vector3()) })
  }, [hovered, bounds])

  const setGlow = (intensity: number) => {
    group.current.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of materials as THREE.MeshStandardMaterial[]) {
        if (mat.emissive) {
          mat.emissive.set(GLOW)
          mat.emissiveIntensity = intensity
        }
      }
    })
  }

  // Base states; the hovered glow ramps in the frame loop below.
  useEffect(() => {
    if (!hovered) setGlow(selected ? 0.22 : 0)
  }, [hovered, selected])

  useFrame(({ clock }) => {
    if (!hovered) return
    if (hoverT0.current === null) hoverT0.current = clock.getElapsedTime()
    const progress = Math.min(
      1,
      (clock.getElapsedTime() - hoverT0.current) / RAMP_SECONDS,
    )
    setGlow(0.12 + 0.33 * progress)
  })

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [hovered])

  // In walk mode the crosshair raycast (WalkControls) owns hover/click;
  // pointer events would report stale coordinates while the pointer is locked.
  const inWalkMode = () => useSceneStore.getState().controlMode === 'walk'

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (inWalkMode()) return
    setHovered(id)
  }
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (inWalkMode()) return
    if (useSceneStore.getState().hoveredId === id) setHovered(null)
  }
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (inWalkMode()) return
    // Ignore clicks that were actually orbit drags.
    if (e.delta > 4) return
    // Log the raycast hit for the mechanical verification pass.
    console.log(`[interact] hit=${id}`)
    select(id)
  }

  return (
    <group
      ref={group}
      position={position}
      userData={{ interactId: id }}
      onPointerOver={onOver}
      onPointerOut={onOut}
      onClick={onClick}
    >
      {children}
      {hovered && bounds && <HoverParticles bounds={bounds} t0={hoverT0} />}
    </group>
  )
}
