import * as THREE from 'three'
import { Suspense, useMemo } from 'react'
import type { Block } from '../blocks/builders'
import { block, column } from '../blocks/builders'
import { PALETTE } from '../blocks/palette'
import { Interactable } from '../Interactable'
import { Torch } from '../Torch'
import { Box } from './Box'

// Front gate: log archway over the south path, low fences to each side,
// and the welcome sign (about/contact) hanging from the beam.
// Fence rails run between posts as separate segments (never through them).

export const gateBlocks: Block[] = (() => {
  const out: Block[] = []
  // Archway pillars straddle the path (path cells are x = -1 and 0).
  column(out, -2, 12, 1, 3, PALETTE.log)
  column(out, 1, 12, 1, 3, PALETTE.log)
  // Crossbeam: unit blocks of sideways (rotated) log texture, tiled.
  for (const x of [-2, -1, 0, 1]) {
    block(out, x, 4, 12, PALETTE.logBeam)
  }
  // Fence posts.
  for (const x of [-4, -6, 3, 5]) {
    block(out, x, 1, 12, PALETTE.log, 0.4, 1, 0.4)
  }
  // Rails: short segments so the plank texture tiles instead of stretching.
  block(out, -2.825, 1.2, 12, PALETTE.plank, 0.65, 0.25, 0.25)
  block(out, -3.475, 1.2, 12, PALETTE.plank, 0.65, 0.25, 0.25)
  block(out, -4.6, 1.2, 12, PALETTE.plank, 0.8, 0.25, 0.25)
  block(out, -5.4, 1.2, 12, PALETTE.plank, 0.8, 0.25, 0.25)
  block(out, 1.825, 1.2, 12, PALETTE.plank, 0.65, 0.25, 0.25)
  block(out, 2.475, 1.2, 12, PALETTE.plank, 0.65, 0.25, 0.25)
  block(out, 3.6, 1.2, 12, PALETTE.plank, 0.8, 0.25, 0.25)
  block(out, 4.4, 1.2, 12, PALETTE.plank, 0.8, 0.25, 0.25)
  return out
})()

/** Low-res canvas texture with chunky text (self-contained, no font files). */
function useTextTexture(text: string): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 48
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = PALETTE.paper
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#3a2f22'
    ctx.font = 'bold 22px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1)
    const tex = new THREE.CanvasTexture(canvas)
    tex.magFilter = THREE.NearestFilter
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [text])
}

export function FrontGate() {
  const pressMe = useTextTexture('PRESS ME')

  return (
    <group>
      <Interactable id="gate-sign" position={[-0.5, 0, 12]}>
        {/* Hangers touch the beam's underside (y=3.5); the board hangs below. */}
        <Box p={[-0.8, 3.3, 0]} s={[0.08, 0.4, 0.08]} color={PALETTE.iron} />
        <Box p={[0.8, 3.3, 0]} s={[0.08, 0.4, 0.08]} color={PALETTE.iron} />
        <Box p={[0, 2.55, 0]} s={[2.4, 1.1, 0.18]} color={PALETTE.plankLight} />
        {/* Paper face with "PRESS ME" on the south side (the spawn side). */}
        <mesh position={[0, 2.55, 0.12]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.75, 0.06]} />
          {[0, 1, 2, 3, 5].map((i) => (
            <meshStandardMaterial
              key={i}
              attach={`material-${i}`}
              color={PALETTE.paper}
              roughness={1}
            />
          ))}
          <meshStandardMaterial attach="material-4" map={pressMe} roughness={1} />
        </mesh>
      </Interactable>

      <Suspense fallback={null}>
        {/* Torches: bases on the plaza-side pillar faces, leaning out. */}
        <Torch position={[-2, 3.1, 11.52]} lean="-z" />
        <Torch position={[1, 3.1, 11.52]} lean="-z" />
      </Suspense>
    </group>
  )
}
