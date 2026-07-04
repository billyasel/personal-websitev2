import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import type { PointerLockControls as PointerLockControlsImpl } from 'three-stdlib'
import type { Block } from './blocks/builders'
import { interactableRegistry } from './Interactable'
import { useSceneStore } from '../state/sceneStore'

// First-person walk mode: pointer lock to look, WASD/arrows to move,
// crosshair raycast for hover/click, simple AABB collision built from the
// same block data the InstancedMesh renders.

const EYE_HEIGHT = 1.65
const WALK_FOV = 62 // wider than the 45° orbit framing — feels right on foot
const BODY_RADIUS = 0.3
const WALK_SPEED = 4.5
const REACH = 9 // max interaction distance, Minecraft-ish
const STEP_TOP = 1.15 // block tops at/below this are floor; above is a wall
const HEAD_CLEARANCE = 2.4
const SPAWN: [number, number] = [-0.5, 15] // on the path outside the gate
const SPAWN_LOOK: [number, number, number] = [-0.5, 2.55, 12] // the gate sign

interface CellInfo {
  floor: number
  solid: boolean
}

/** Collapse the block list into per-cell floor height + wall info. */
function buildCollisionMap(blocks: Block[]): Map<string, CellInfo> {
  const map = new Map<string, CellInfo>()
  for (const b of blocks) {
    const sy = b.sy ?? 1
    const top = b.y + sy / 2
    const bottom = b.y - sy / 2
    if (bottom > 3) continue // beams, clouds — never at body height
    const sx = b.sx ?? 1
    const sz = b.sz ?? 1
    for (let cx = Math.round(b.x - sx / 2 + 0.01); cx <= Math.round(b.x + sx / 2 - 0.01); cx++) {
      for (let cz = Math.round(b.z - sz / 2 + 0.01); cz <= Math.round(b.z + sz / 2 - 0.01); cz++) {
        const key = `${cx},${cz}`
        const cell = map.get(key) ?? { floor: -Infinity, solid: false }
        if (top <= STEP_TOP && top > cell.floor) cell.floor = top
        if (top > STEP_TOP && bottom < HEAD_CLEARANCE) cell.solid = true
        map.set(key, cell)
      }
    }
  }
  return map
}

const forward = new THREE.Vector3()
const right = new THREE.Vector3()
const move = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)
const CENTER = new THREE.Vector2(0, 0)

export function WalkControls({ blocks }: { blocks: Block[] }) {
  const controls = useRef<PointerLockControlsImpl | null>(null)
  const { camera, raycaster } = useThree()
  const keys = useRef(new Set<string>())

  const cells = useMemo(() => buildCollisionMap(blocks), [blocks])

  const setPointerLocked = useSceneStore((s) => s.setPointerLocked)
  const teleport = useSceneStore((s) => s.teleport)
  const setTeleport = useSceneStore((s) => s.setTeleport)
  const selectedId = useSceneStore((s) => s.selectedId)
  const lockRequested = useSceneStore((s) => s.lockRequested)
  const prevSelected = useRef<string | null>(null)

  const cellAt = (x: number, z: number) => cells.get(`${Math.round(x)},${Math.round(z)}`)

  const walkable = (x: number, z: number): boolean => {
    // Sample the four corners of the body footprint; every cell must exist
    // (on the island) and be wall-free.
    for (const dx of [-BODY_RADIUS, BODY_RADIUS])
      for (const dz of [-BODY_RADIUS, BODY_RADIUS]) {
        const cell = cellAt(x + dx, z + dz)
        if (!cell || cell.solid || cell.floor === -Infinity) return false
      }
    return true
  }

  const floorAt = (x: number, z: number): number => {
    const cell = cellAt(x, z)
    return cell && cell.floor !== -Infinity ? cell.floor : 0.5
  }

  // Spawn just outside the front gate, facing its "press me" sign.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = WALK_FOV
    cam.updateProjectionMatrix()
    camera.position.set(SPAWN[0], floorAt(SPAWN[0], SPAWN[1]) + EYE_HEIGHT, SPAWN[1])
    camera.lookAt(...SPAWN_LOOK)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Nav teleport: place the player and face the zone.
  useEffect(() => {
    if (!teleport) return
    const [x, z] = teleport.pos
    camera.position.set(x, floorAt(x, z) + EYE_HEIGHT, z)
    camera.lookAt(teleport.look[0], camera.position.y - 0.8, teleport.look[1])
    setTeleport(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teleport])

  // Opening a content panel releases the pointer so the visitor can read;
  // closing it grabs the pointer again so they're right back to walking.
  useEffect(() => {
    const wasOpen = prevSelected.current !== null
    prevSelected.current = selectedId
    if (selectedId) {
      if (controls.current?.isLocked) controls.current.unlock()
    } else if (wasOpen) {
      controls.current?.lock()
    }
  }, [selectedId])

  // External lock requests (e.g. the welcome card's "Start exploring").
  useEffect(() => {
    if (lockRequested > 0) controls.current?.lock()
  }, [lockRequested])

  useEffect(() => {
    const MOVEMENT_CODES = new Set([
      'KeyW', 'KeyA', 'KeyS', 'KeyD',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    ])
    const down = (e: KeyboardEvent) => {
      if (!MOVEMENT_CODES.has(e.code)) return
      if (controls.current?.isLocked) e.preventDefault()
      keys.current.add(e.code)
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.code)
    // Click while locked = interact with whatever the crosshair hovers.
    // (The very first click locks the pointer instead: isLocked is still
    // false during that mousedown.)
    const onMouseDown = () => {
      if (!controls.current?.isLocked) return
      const hovered = useSceneStore.getState().hoveredId
      if (hovered) {
        console.log(`[interact] hit=${hovered}`)
        useSceneStore.getState().select(hovered)
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('mousedown', onMouseDown)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('mousedown', onMouseDown)
    }
  }, [])

  useFrame((_, delta) => {
    const locked = controls.current?.isLocked ?? false

    if (locked) {
      // --- Movement (axis-separated so you slide along walls) ---
      const k = keys.current
      const f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0)
      const s = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0)
      if (f !== 0 || s !== 0) {
        camera.getWorldDirection(forward)
        forward.y = 0
        forward.normalize()
        right.crossVectors(forward, UP)
        move.copy(forward).multiplyScalar(f).addScaledVector(right, s)
        move.normalize().multiplyScalar(WALK_SPEED * Math.min(delta, 0.05))
        const { x, z } = camera.position
        if (walkable(x + move.x, z)) camera.position.x = x + move.x
        if (walkable(camera.position.x, z + move.z)) camera.position.z = z + move.z
      }
      // Ease eye height toward the floor under our feet (steps, slabs).
      const targetY = floorAt(camera.position.x, camera.position.z) + EYE_HEIGHT
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        targetY,
        Math.min(1, delta * 12),
      )

      // --- Crosshair hover raycast (live registry: includes interactables
      // that mounted late inside <Suspense>) ---
      raycaster.setFromCamera(CENTER, camera)
      const hits = raycaster.intersectObjects([...interactableRegistry], true)
      let hovered: string | null = null
      if (hits.length > 0 && hits[0].distance <= REACH) {
        let obj: THREE.Object3D | null = hits[0].object
        while (obj && !obj.userData.interactId) obj = obj.parent
        hovered = (obj?.userData.interactId as string) ?? null
      }
      if (useSceneStore.getState().hoveredId !== hovered) {
        useSceneStore.getState().setHovered(hovered)
      }
    }

    // Expose state for the automated verification pass.
    const w = window as unknown as { __camPos: number[]; __hitTargets: number }
    w.__camPos = [camera.position.x, camera.position.y, camera.position.z]
    w.__hitTargets = interactableRegistry.size
  })

  return (
    <PointerLockControls
      ref={controls}
      // Only canvas clicks grab the pointer — without this, drei listens on
      // the whole document and clicking any UI button would lock the mouse.
      selector="canvas"
      onLock={() => setPointerLocked(true)}
      onUnlock={() => {
        setPointerLocked(false)
        useSceneStore.getState().setHovered(null)
      }}
    />
  )
}
