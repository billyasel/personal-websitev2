import { Suspense } from 'react'
import type { Block } from '../blocks/builders'
import { block, column, fill } from '../blocks/builders'
import { PALETTE } from '../blocks/palette'
import { ovenFrontUrl, ovenSideUrl, ovenTopUrl } from '../blocks/textures'
import { Interactable } from '../Interactable'
import { Torch } from '../Torch'
import { Box, BookshelfBlock, FaceBox } from './Box'

// Workshop (NW): open-faced diorama building — plank floor, back walls on
// the north/west sides, log corner pillars and a beam ring on top so the
// interior stays visible from the default SE camera.
// Interactables: terminal (current build), oven (cooking), bookshelf (writing).
// Layout rule: no two blocks may occupy the same cells (z-fighting), so wall
// fills skip the pillar corners and the floor skips wall/pillar cells.

const X1 = -12
const X2 = -6
const Z1 = -10
const Z2 = -4

export const workshopBlocks: Block[] = (() => {
  const out: Block[] = []
  // Plank floor slab (top at y = 1.0), skipping wall and pillar cells.
  for (let x = X1 + 1; x <= X2; x++)
    for (let z = Z1 + 1; z <= Z2; z++) {
      if (x === X2 && z === Z2) continue // SE pillar
      block(out, x, 0.75, z, PALETTE.plank, 1, 0.5, 1)
    }
  // Back walls: north (z = Z1) and west (x = X1), corners left to the pillars.
  fill(out, X1 + 1, X2 - 1, 1, 3, Z1, Z1, PALETTE.plankLight)
  fill(out, X1, X1, 1, 3, Z1 + 1, Z2 - 1, PALETTE.plankLight)
  // Log corner pillars, one block taller than the walls.
  for (const [x, z] of [
    [X1, Z1],
    [X2, Z1],
    [X1, Z2],
    [X2, Z2],
  ] as const) {
    column(out, x, z, 1, 4, PALETTE.log)
  }
  // Beam ring at the top: unit segments so the rotated log texture tiles
  // along each beam. Full height so the roof sits flush on beams + pillars.
  for (let x = X1 + 1; x <= X2 - 1; x++) {
    block(out, x, 4, Z1, PALETTE.logBeam, 1, 1, 0.6)
    block(out, x, 4, Z2, PALETTE.logBeam, 1, 1, 0.6)
  }
  for (let z = Z1 + 1; z <= Z2 - 1; z++) {
    block(out, X1, 4, z, PALETTE.logBeam, 0.6, 1, 1)
    block(out, X2, 4, z, PALETTE.logBeam, 0.6, 1, 1)
  }
  // Gabled roof: stair-stepped plank rows climbing from both eaves to a
  // ridge (upside-down V, deliberately blocky — no smooth 45° faces).
  for (let i = 0; X1 + i <= X2 - i; i++) {
    for (let z = Z1; z <= Z2; z++) {
      block(out, X1 + i, 5 + i, z, PALETTE.plank)
      if (X1 + i !== X2 - i) block(out, X2 - i, 5 + i, z, PALETTE.plank)
    }
  }
  // Gable ends: fill the triangular openings at both ends of the roof.
  for (let i = 0; X1 + i + 1 <= X2 - i - 1; i++) {
    for (let x = X1 + i + 1; x <= X2 - i - 1; x++) {
      block(out, x, 5 + i, Z1, PALETTE.plankLight)
      block(out, x, 5 + i, Z2, PALETTE.plankLight)
    }
  }
  // Step up to the floor at the south entrance (outside the slab footprint).
  block(out, -7, 0.65, -3.1, PALETTE.plank, 1, 0.3, 0.8)
  return out
})()

export function Workshop() {
  return (
    <group>
      {/* Terminal on a desk against the north wall. */}
      <Interactable id="workshop-terminal" position={[-10.5, 1, -9]}>
        <Box p={[0, 0.55, 0]} s={[2, 0.15, 1]} color={PALETTE.logDark} />
        <Box p={[-0.7, 0.25, 0.3]} s={[0.15, 0.5, 0.15]} color={PALETTE.logDark} />
        <Box p={[0.7, 0.25, 0.3]} s={[0.15, 0.5, 0.15]} color={PALETTE.logDark} />
        <Box p={[0, 1.1, -0.15]} s={[1.3, 0.9, 0.12]} color={PALETTE.iron} />
        <Box p={[0, 1.1, -0.08]} s={[1.05, 0.65, 0.06]} color={PALETTE.screen} />
        <Box p={[0, 0.68, 0.25]} s={[0.9, 0.08, 0.35]} color={PALETTE.stoneDark} />
      </Interactable>

      <Suspense fallback={null}>
        {/* Oven against the west wall (cooking). */}
        <Interactable id="workshop-oven" position={[-10.9, 1, -6]}>
          <FaceBox p={[0, 0.5, 0]} front={ovenFrontUrl} side={ovenSideUrl} top={ovenTopUrl} facing="+x" />
        </Interactable>

        {/* Technical bookshelf against the north wall. */}
        <Interactable id="workshop-bookshelf" position={[-7, 0, -9]}>
          <BookshelfBlock p={[0, 1.5, 0]} facing="+z" />
          <BookshelfBlock p={[0, 2.5, 0]} facing="+z" />
        </Interactable>

        {/* Torches: bases on the wall faces, leaning out at 30°. */}
        <Torch position={[-9, 2.85, -9.48]} lean="+z" />
        <Torch position={[-11.48, 2.85, -5.5]} lean="+x" />
      </Suspense>
    </group>
  )
}
