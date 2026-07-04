import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import { configureBlockTexture } from '../blocks/InstancedBlocks'
import { frontBookshelfUrl, plankUrl } from '../blocks/textures'

interface BoxProps {
  p: [number, number, number]
  s?: [number, number, number]
  color: string
}

/** Small solid-color box mesh for interactable objects (non-instanced; these are few). */
export function Box({ p, s = [1, 1, 1], color }: BoxProps) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} roughness={1} metalness={0} />
    </mesh>
  )
}

interface TexBoxProps {
  p: [number, number, number]
  s?: [number, number, number]
  map: string
  tint?: string
}

/** Box with one texture on every face (suspends while the texture loads). */
export function TexBox({ p, s = [1, 1, 1], map, tint = '#ffffff' }: TexBoxProps) {
  const tex = useTexture(map)
  useMemo(() => configureBlockTexture(tex), [tex])
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial map={tex} color={tint} roughness={1} metalness={0} />
    </mesh>
  )
}

type Facing = '+x' | '-x' | '+z' | '-z'
// three.js box material slot order: +x, -x, +y, -y, +z, -z
const FACE_SLOT: Record<Facing, number> = { '+x': 0, '-x': 1, '+z': 4, '-z': 5 }

interface FaceBoxProps {
  p: [number, number, number]
  s?: [number, number, number]
  /** Texture for the face pointing in `facing`. */
  front: string
  side: string
  top?: string
  facing?: Facing
}

/** Box with a distinct "front" texture (ovens, bookshelves, …). */
export function FaceBox({ p, s = [1, 1, 1], front, side, top, facing = '+z' }: FaceBoxProps) {
  const frontTex = useTexture(front)
  const sideTex = useTexture(side)
  const topTex = useTexture(top ?? side)
  useMemo(() => {
    for (const tex of [frontTex, sideTex, topTex]) configureBlockTexture(tex)
  }, [frontTex, sideTex, topTex])

  const frontSlot = FACE_SLOT[facing]
  const maps = [sideTex, sideTex, topTex, sideTex, sideTex, sideTex]
  maps[frontSlot] = frontTex

  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      {maps.map((map, i) => (
        <meshStandardMaterial key={i} attach={`material-${i}`} map={map} roughness={1} metalness={0} />
      ))}
    </mesh>
  )
}

/** One bookshelf cube: book spines on the front, plank everywhere else. */
export function BookshelfBlock({ p, facing = '+z' }: { p: [number, number, number]; facing?: Facing }) {
  return <FaceBox p={p} front={frontBookshelfUrl} side={plankUrl} facing={facing} />
}
