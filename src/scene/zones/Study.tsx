import { Suspense } from 'react'
import type { Block } from '../blocks/builders'
import { block, column, fill } from '../blocks/builders'
import { PALETTE } from '../blocks/palette'
import { Interactable } from '../Interactable'
import { Torch } from '../Torch'
import { Box, BookshelfBlock } from './Box'

// Study (E): cozy reading corner — plank floor, back walls north/east with
// a bright window, bookshelf stacks, and a writing desk.
// Interactables: bookshelf (books/philosophy), desk (film/content).
// Layout rule: no two blocks may occupy the same cells (z-fighting) — the
// window is real wall cells (paper-bright), not a box inside the wall.

const X1 = 8
const X2 = 13
const Z1 = 1
const Z2 = 7

export const studyBlocks: Block[] = (() => {
  const out: Block[] = []
  // Plank floor slab (top at y = 1.0), skipping wall and pillar cells.
  for (let x = X1; x <= X2 - 1; x++)
    for (let z = Z1 + 1; z <= Z2; z++) {
      if (x === X1 && z === Z2) continue // SW pillar
      block(out, x, 0.75, z, PALETTE.plank, 1, 0.5, 1)
    }
  // North wall (solid — the "window" is an interior-only panel so nothing
  // shows through the outside of the building).
  fill(out, X1 + 1, X2 - 1, 1, 3, Z1, Z1, PALETTE.plankLight)
  // Bright window panel mounted flush on the interior wall face.
  block(out, 10.5, 2, Z1 + 0.53, PALETTE.paper, 1.96, 1.4, 0.06)
  // East wall (corners left to the pillars).
  fill(out, X2, X2, 1, 3, Z1 + 1, Z2 - 1, PALETTE.plankLight)
  // Log corner pillars + beam ring (open roof, interior stays visible).
  for (const [x, z] of [
    [X1, Z1],
    [X2, Z1],
    [X1, Z2],
    [X2, Z2],
  ] as const) {
    column(out, x, z, 1, 4, PALETTE.log)
  }
  // Beam ring: unit segments so the rotated log texture tiles, not
  // stretches. Full height so the roof sits flush on beams + pillars.
  for (let x = X1 + 1; x <= X2 - 1; x++) {
    block(out, x, 4, Z1, PALETTE.logBeam, 1, 1, 0.6)
    block(out, x, 4, Z2, PALETTE.logBeam, 1, 1, 0.6)
  }
  for (let z = Z1 + 1; z <= Z2 - 1; z++) {
    block(out, X1, 4, z, PALETTE.logBeam, 0.6, 1, 1)
    block(out, X2, 4, z, PALETTE.logBeam, 0.6, 1, 1)
  }
  // Gabled roof: stair-stepped plank rows (even width, so the top is a
  // 2-wide flat ridge — still reads as an upside-down V).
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
  // Step up to the floor at the west entrance (outside the slab footprint).
  block(out, 7.1, 0.65, 4, PALETTE.plank, 0.8, 0.3, 1)
  return out
})()

export function Study() {
  return (
    <group>
      <Suspense fallback={null}>
        {/* Tall bookshelf against the east wall (2 wide × 2 tall). */}
        <Interactable id="study-bookshelf" position={[12, 0, 3.5]}>
          <BookshelfBlock p={[0, 1.5, -0.5]} facing="-x" />
          <BookshelfBlock p={[0, 2.5, -0.5]} facing="-x" />
          <BookshelfBlock p={[0, 1.5, 0.5]} facing="-x" />
          <BookshelfBlock p={[0, 2.5, 0.5]} facing="-x" />
        </Interactable>

        {/* Torches: bases on the wall faces, leaning out at 30°. */}
        <Torch position={[9, 2.85, 1.52]} lean="+z" />
        <Torch position={[12.48, 2.85, 5.5]} lean="-x" />
      </Suspense>

      {/* Writing desk with journal and chair, facing the window. */}
      <Interactable id="study-desk" position={[10, 1, 3.2]}>
        <Box p={[0, 0.6, 0]} s={[1.8, 0.15, 1]} color={PALETTE.logDark} />
        <Box p={[-0.7, 0.3, 0.3]} s={[0.15, 0.6, 0.15]} color={PALETTE.logDark} />
        <Box p={[0.7, 0.3, 0.3]} s={[0.15, 0.6, 0.15]} color={PALETTE.logDark} />
        <Box p={[-0.7, 0.3, -0.3]} s={[0.15, 0.6, 0.15]} color={PALETTE.logDark} />
        <Box p={[0.7, 0.3, -0.3]} s={[0.15, 0.6, 0.15]} color={PALETTE.logDark} />
        {/* Open journal + quill pot. */}
        <Box p={[-0.2, 0.72, 0]} s={[0.7, 0.08, 0.5]} color={PALETTE.paper} />
        <Box p={[-0.2, 0.81, 0]} s={[0.06, 0.1, 0.5]} color={PALETTE.bookRed} />
        <Box p={[0.5, 0.8, -0.15]} s={[0.15, 0.25, 0.15]} color={PALETTE.iron} />
        {/* Chair. */}
        <Box p={[0, 0.35, 1.06]} s={[0.7, 0.12, 0.6]} color={PALETTE.plankLight} />
        <Box p={[0, 0.145, 1.31]} s={[0.6, 0.29, 0.1]} color={PALETTE.plankLight} />
        <Box p={[0, 0.7, 1.42]} s={[0.7, 0.8, 0.12]} color={PALETTE.plankLight} />
      </Interactable>
    </group>
  )
}
