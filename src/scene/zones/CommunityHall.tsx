import * as THREE from 'three'
import { Suspense, useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import type { Block } from '../blocks/builders'
import { block, fill } from '../blocks/builders'
import { PALETTE } from '../blocks/palette'
import { configureBlockTexture } from '../blocks/InstancedBlocks'
import { bannerPurpleUrl, bannerRedUrl } from '../blocks/textures'
import { Interactable } from '../Interactable'
import { Torch } from '../Torch'
import { Box } from './Box'

// Community hall (W): stone gathering wall with hanging banners, a stone
// forecourt, a signpost, and a chalkboard mounted on the wall.
// Interactables: signpost (community/events), chalkboard (talks/teaching).

const WX = -13 // wall runs along x = WX
const Z1 = 1
const Z2 = 7

export const communityBlocks: Block[] = (() => {
  const out: Block[] = []
  // Main stone wall, 5 high, with short returns on each end.
  fill(out, WX, WX, 1, 5, Z1, Z2, PALETTE.stone)
  fill(out, WX + 1, WX + 1, 1, 4, Z1, Z1, PALETTE.stoneDark)
  fill(out, WX + 1, WX + 1, 1, 4, Z2, Z2, PALETTE.stoneDark)
  // Cap course along the top: unit segments so the stone texture tiles.
  for (let z = Z1; z <= Z2; z++) block(out, WX, 5.75, z, PALETTE.stoneDark, 1.2, 0.5, 1)
  // (Hanging banners are textured meshes in the component below.)
  // Stone forecourt slabs in front of the wall.
  for (let x = WX + 1; x <= WX + 4; x++)
    for (let z = Z1 + 1; z <= Z2 - 1; z++)
      block(out, x, 0.7, z, (x + z) % 2 === 0 ? PALETTE.stone : PALETTE.stoneDark, 1, 0.4, 1)
  // Two log benches facing the wall (short, so the bark isn't stretched).
  block(out, WX + 4, 1.075, Z1 + 1.5, PALETTE.log, 0.6, 0.35, 1.15)
  block(out, WX + 4, 1.075, Z2 - 1.5, PALETTE.log, 0.6, 0.35, 1.15)
  return out
})()

/**
 * Wall banner with custom art on the outward (+x) face. The art keeps its
 * aspect ratio pinned to the top of the banner; clamped edge pixels fill the
 * cloth below it.
 */
function Banner({ z, url, trim }: { z: number; url: string; trim: string }) {
  const raw = useTexture(url)
  const tex = useMemo(() => {
    const t = raw.clone()
    configureBlockTexture(t)
    const w = 0.8
    const h = 2.2
    const img = raw.image as { width: number; height: number }
    const repeatY = (h / w) * (img.width / img.height)
    t.wrapS = THREE.ClampToEdgeWrapping
    t.wrapT = THREE.ClampToEdgeWrapping
    t.repeat.set(1, repeatY)
    t.offset.set(0, 1 - repeatY) // pin the art to the top edge
    return t
  }, [raw])

  return (
    <mesh position={[WX + 0.565, 4, z]} castShadow>
      <boxGeometry args={[0.12, 2.2, 0.8]} />
      {/* +x face carries the art; edges/back stay trim-colored. */}
      <meshStandardMaterial attach="material-0" map={tex} roughness={1} />
      {[1, 2, 3, 4, 5].map((i) => (
        <meshStandardMaterial key={i} attach={`material-${i}`} color={trim} roughness={1} />
      ))}
    </mesh>
  )
}

export function CommunityHall() {
  return (
    <group>
      <Suspense fallback={null}>
        <Banner z={Z1 + 1} url={bannerRedUrl} trim={PALETTE.bannerRed} />
        <Banner z={Z2 - 1} url={bannerPurpleUrl} trim={PALETTE.bannerPurple} />
      </Suspense>
      {/* Chalkboard mounted mid-wall between the banners. Layers stack
          outward: frame → slate face → chalk lines, no interpenetration. */}
      <Interactable id="community-chalkboard" position={[WX + 0.6, 3.2, 4]}>
        <Box p={[0, 0, 0]} s={[0.15, 1.9, 2.6]} color={PALETTE.log} />
        <Box p={[0.085, 0, 0]} s={[0.02, 1.6, 2.3]} color={PALETTE.chalkboard} />
        <Box p={[0.105, 0.3, -0.4]} s={[0.02, 0.08, 1.1]} color={PALETTE.paper} />
        <Box p={[0.105, 0, -0.2]} s={[0.02, 0.08, 1.4]} color={PALETTE.paper} />
        <Box p={[0.105, -0.3, -0.5]} s={[0.02, 0.08, 0.8]} color={PALETTE.paper} />
      </Interactable>

      {/* Signpost on the forecourt; arrow boards butt against the post. */}
      <Interactable id="community-signpost" position={[-9, 1, 4]}>
        <Box p={[0, 1.0, 0]} s={[0.18, 2.2, 0.18]} color={PALETTE.log} />
        <Box p={[0.59, 1.8, 0]} s={[1.0, 0.45, 0.1]} color={PALETTE.plankLight} />
        <Box p={[-0.59, 1.25, 0]} s={[1.0, 0.45, 0.1]} color={PALETTE.plankLight} />
        <Box p={[0.59, 1.8, 0.065]} s={[0.8, 0.28, 0.03]} color={PALETTE.paper} />
        <Box p={[-0.59, 1.25, 0.065]} s={[0.8, 0.28, 0.03]} color={PALETTE.paper} />
      </Interactable>

      <Suspense fallback={null}>
        {/* Torches: bases on the return-wall fronts, leaning toward the court. */}
        <Torch position={[-11.48, 3.35, 1]} lean="+x" />
        <Torch position={[-11.48, 3.35, 7]} lean="+x" />
      </Suspense>
    </group>
  )
}
