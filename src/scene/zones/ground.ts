import type { Block } from '../blocks/builders'
import { block } from '../blocks/builders'
import { PALETTE } from '../blocks/palette'

// Circular floating-island ground with a tapered underside, a path network
// connecting the five zones, and a few decorative clouds.

const R = 16.5

function inIsland(x: number, z: number, radius: number): boolean {
  return x * x + z * z <= radius * radius
}

/** Deterministic pseudo-random for stable grass speckling. */
function speckle(x: number, z: number): boolean {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return n - Math.floor(n) > 0.82
}

function pathCells(): Set<string> {
  const cells = new Set<string>()
  const add = (x: number, z: number) => cells.add(`${x},${z}`)
  // Main path: south edge (through the gate) up to the plaza.
  for (let z = 2; z <= 16; z++) {
    add(-1, z)
    add(0, z)
  }
  // Plaza: 5x5 ring around the campfire at (0,0).
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++) {
      if (Math.abs(x) === 2 || Math.abs(z) === 2 || (x === 0 && z === 2)) add(x, z)
    }
  // Branch west to the community hall, then north to the workshop.
  for (let x = -8; x <= -2; x++) add(x, 3)
  for (let z = -4; z <= 3; z++) add(-7, z)
  // Branch east to the study, then north to the gym.
  for (let x = 2; x <= 8; x++) add(x, 4)
  for (let z = -4; z <= 4; z++) add(7, z)
  return cells
}

export function groundBlocks(): Block[] {
  const out: Block[] = []
  const paths = pathCells()

  for (let x = -17; x <= 17; x++) {
    for (let z = -17; z <= 17; z++) {
      if (!inIsland(x, z, R)) continue
      // Top layer: path or speckled grass.
      const isPath = paths.has(`${x},${z}`)
      const top = isPath
        ? PALETTE.path
        : speckle(x, z)
          ? PALETTE.grassLight
          : PALETTE.grass
      block(out, x, 0, z, top)
      // Tapered underside: dirt, then stone core.
      block(out, x, -1, z, PALETTE.dirt)
      if (inIsland(x, z, R - 2)) block(out, x, -2, z, PALETTE.dirt)
      if (inIsland(x, z, R - 5)) block(out, x, -3, z, PALETTE.stoneDark)
      if (inIsland(x, z, R - 9)) block(out, x, -4, z, PALETTE.stoneDark)
    }
  }

  return out
}
