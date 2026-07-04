// Helpers for declaring static (instanced) blocks as plain data.
// Every block is a unit-ish cube; sx/sy/sz allow slabs and beams.

export interface Block {
  x: number
  y: number
  z: number
  color: string
  sx?: number
  sy?: number
  sz?: number
}

/** Push a filled box of unit blocks spanning inclusive integer ranges. */
export function fill(
  out: Block[],
  x1: number,
  x2: number,
  y1: number,
  y2: number,
  z1: number,
  z2: number,
  color: string,
): void {
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++)
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++)
      for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++)
        out.push({ x, y, z, color })
}

/** Push a single block (optionally scaled — for slabs, beams, boards). */
export function block(
  out: Block[],
  x: number,
  y: number,
  z: number,
  color: string,
  sx = 1,
  sy = 1,
  sz = 1,
): void {
  out.push({ x, y, z, color, sx, sy, sz })
}

/** Push a vertical column of blocks from y1 to y2. */
export function column(
  out: Block[],
  x: number,
  z: number,
  y1: number,
  y2: number,
  color: string,
): void {
  fill(out, x, x, y1, y2, z, z, color)
}
