import { create } from 'zustand'
import type { ZoneId } from '../content/zones'

export type ControlMode = 'walk' | 'orbit'

interface Teleport {
  /** XZ position to place the player at (Y is derived from the floor). */
  pos: [number, number]
  /** XZ point the player should face after teleporting. */
  look: [number, number]
}

interface SceneState {
  /** Interactable currently under the pointer / crosshair. */
  hoveredId: string | null
  /** Interactable whose content panel is open. */
  selectedId: string | null
  /** Zone the camera is currently flying to (orbit mode only). */
  focusZone: ZoneId | null
  /** walk = first-person (desktop default); orbit = drag/pan (touch default). */
  controlMode: ControlMode
  /** Whether the pointer is currently locked (walk mode). */
  pointerLocked: boolean
  /** Pending walk-mode teleport requested by the Nav. */
  teleport: Teleport | null
  /** Increments to ask WalkControls to grab the pointer (welcome CTA, etc.). */
  lockRequested: number
  setHovered: (id: string | null) => void
  select: (id: string | null) => void
  setFocusZone: (zone: ZoneId | null) => void
  setControlMode: (mode: ControlMode) => void
  setPointerLocked: (locked: boolean) => void
  setTeleport: (t: Teleport | null) => void
  requestLock: () => void
}

/** Touch-first devices have no keyboard, so they default to orbit. */
export function isCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
}

export const useSceneStore = create<SceneState>((set) => ({
  hoveredId: null,
  selectedId: null,
  focusZone: null,
  controlMode: isCoarsePointer() ? 'orbit' : 'walk',
  pointerLocked: false,
  teleport: null,
  lockRequested: 0,
  setHovered: (id) => set({ hoveredId: id }),
  select: (id) => set({ selectedId: id }),
  setFocusZone: (zone) => set({ focusZone: zone }),
  setControlMode: (mode) => set({ controlMode: mode, focusZone: null, teleport: null }),
  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  setTeleport: (t) => set({ teleport: t }),
  requestLock: () => set((s) => ({ lockRequested: s.lockRequested + 1 })),
}))
