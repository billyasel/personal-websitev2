import { Suspense } from 'react'
import type { Block } from '../blocks/builders'
import { block, fill } from '../blocks/builders'
import { PALETTE } from '../blocks/palette'
import { goldUrl } from '../blocks/textures'
import { Interactable } from '../Interactable'
import { Torch } from '../Torch'
import { Box, TexBox } from './Box'

// Gym corner (NE): outdoor training pad with a bench-press station and a
// stone trophy shelf along the back. Interactables: bench press (lifting),
// trophy (races). Bench proportions/colors follow the bench-press pixel art
// in src/assets/textures (black bench + plates, steel bar, dark uprights).

const X1 = 7
const X2 = 12
const Z1 = -10
const Z2 = -4

export const gymBlocks: Block[] = (() => {
  const out: Block[] = []
  // Rubber training pad (top at y = 1.0); the shelf row (z = Z1) is skipped
  // so the shelf stands on the ground instead of inside the pad.
  for (let x = X1; x <= X2; x++)
    for (let z = Z1 + 1; z <= Z2; z++)
      block(out, x, 0.75, z, (x + z) % 2 === 0 ? PALETTE.rubber : PALETTE.iron, 1, 0.5, 1)
  // Stone trophy shelf along the back edge.
  fill(out, X1 + 1, X2 - 1, 1, 1, Z1, Z1, PALETTE.stone)
  fill(out, X1 + 1, X2 - 1, 2, 2, Z1, Z1, PALETTE.stoneDark)
  // Shelf top: unit slabs so the stone texture tiles instead of stretching.
  for (let x = X1 + 1; x <= X2 - 1; x++) block(out, x, 2.75, Z1, PALETTE.stone, 1, 0.5, 1)
  // Dumbbell rack (decorative), fully on the pad.
  block(out, X2 - 0.5, 1.3, Z2, PALETTE.iron, 0.3, 0.6, 0.3)
  block(out, X2 - 0.5, 1.725, Z2, PALETTE.stoneDark, 0.9, 0.25, 0.4)
  return out
})()

/** Bench-press station: bench along +x, bar racked on uprights at the head. */
function BenchPress() {
  return (
    <>
      {/* Bench pad + legs (black, like the pixel art). */}
      <Box p={[0.35, 0.55, 0]} s={[1.5, 0.14, 0.55]} color="#17171a" />
      <Box p={[-0.25, 0.24, 0]} s={[0.12, 0.48, 0.4]} color={PALETTE.iron} />
      <Box p={[0.95, 0.24, 0]} s={[0.12, 0.48, 0.4]} color={PALETTE.iron} />
      {/* Uprights + cradles. */}
      <Box p={[-0.55, 0.45, -0.5]} s={[0.12, 0.9, 0.12]} color={PALETTE.iron} />
      <Box p={[-0.55, 0.45, 0.5]} s={[0.12, 0.9, 0.12]} color={PALETTE.iron} />
      <Box p={[-0.55, 0.95, -0.5]} s={[0.16, 0.1, 0.16]} color="#17171a" />
      <Box p={[-0.55, 0.95, 0.5]} s={[0.16, 0.1, 0.16]} color="#17171a" />
      {/* Bar, split into segments around the cradles and plates so no two
          boxes ever share space. */}
      <Box p={[-0.55, 0.95, 0]} s={[0.08, 0.08, 0.84]} color="#c9ccd1" />
      <Box p={[-0.55, 0.95, 0.655]} s={[0.08, 0.08, 0.15]} color="#c9ccd1" />
      <Box p={[-0.55, 0.95, -0.655]} s={[0.08, 0.08, 0.15]} color="#c9ccd1" />
      <Box p={[-0.55, 0.95, 1.065]} s={[0.08, 0.08, 0.11]} color="#c9ccd1" />
      <Box p={[-0.55, 0.95, -1.065]} s={[0.08, 0.08, 0.11]} color="#c9ccd1" />
      {/* Plates: big inner, small outer (black). */}
      <Box p={[-0.55, 0.95, 0.8]} s={[0.55, 0.55, 0.14]} color="#17171a" />
      <Box p={[-0.55, 0.95, -0.8]} s={[0.55, 0.55, 0.14]} color="#17171a" />
      <Box p={[-0.55, 0.95, 0.94]} s={[0.4, 0.4, 0.14]} color="#26262b" />
      <Box p={[-0.55, 0.95, -0.94]} s={[0.4, 0.4, 0.14]} color="#26262b" />
    </>
  )
}

export function GymCorner() {
  return (
    <group>
      {/* Bench press in the middle of the pad. */}
      <Interactable id="gym-barbell" position={[9.5, 1, -6.5]}>
        <BenchPress />
      </Interactable>

      <Suspense fallback={null}>
        {/* Trophy + medal on the stone shelf — gold texture. */}
        <Interactable id="gym-trophy" position={[9.5, 3, -10]}>
          <Box p={[-0.6, 0.15, 0]} s={[0.5, 0.3, 0.5]} color={PALETTE.stoneDark} />
          <TexBox p={[-0.6, 0.55, 0]} s={[0.35, 0.5, 0.35]} map={goldUrl} />
          <TexBox p={[-0.6, 0.9, 0]} s={[0.6, 0.2, 0.45]} map={goldUrl} />
          {/* Medal on a small stand: pole, crossbar, ribbon, gold disc. */}
          <Box p={[0.7, 0.45, 0]} s={[0.08, 0.9, 0.08]} color={PALETTE.logDark} />
          <Box p={[0.7, 0.94, 0]} s={[0.5, 0.08, 0.08]} color={PALETTE.logDark} />
          <Box p={[0.7, 0.65, 0.1]} s={[0.1, 0.5, 0.03]} color={PALETTE.bannerRed} />
          <TexBox p={[0.7, 0.26, 0.1]} s={[0.28, 0.28, 0.05]} map={goldUrl} />
        </Interactable>

        {/* Torch standing upright on the trophy shelf. */}
        <Torch position={[11, 3.0, -10]} />
      </Suspense>
    </group>
  )
}
