import * as THREE from 'three'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import type { Block } from './builders'
import type { TexturedGroup } from './textures'

const tmpMatrix = new THREE.Matrix4()
const tmpQuat = new THREE.Quaternion()
const tmpPos = new THREE.Vector3()
const tmpScale = new THREE.Vector3()
const tmpColor = new THREE.Color()

function useInstances(blocks: Block[]) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const mesh = ref.current
    blocks.forEach((b, i) => {
      tmpPos.set(b.x, b.y, b.z)
      tmpScale.set(b.sx ?? 1, b.sy ?? 1, b.sz ?? 1)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      mesh.setMatrixAt(i, tmpMatrix)
      mesh.setColorAt(i, tmpColor.set(b.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [blocks])
  return ref
}

/** Crisp pixel-art sampling: nearest up close, mipmapped in the distance. */
export function configureBlockTexture(tex: THREE.Texture) {
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
}

/**
 * Flat-color instanced blocks (palette colors with no texture yet).
 * One draw call; per-instance color via instanceColor.
 */
export function InstancedBlocks({ blocks }: { blocks: Block[] }) {
  const ref = useInstances(blocks)
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, blocks.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial color="#ffffff" roughness={1} metalness={0} />
    </instancedMesh>
  )
}

/**
 * One instanced mesh per texture set (block color acts as a tint).
 * Box material slots are ordered +x,-x,+y,-y,+z,-z — sides, top, bottom.
 */
export function TexturedBlocks({ group }: { group: TexturedGroup }) {
  const sideRaw = useTexture(group.side)
  const topRaw = useTexture(group.top ?? group.side)
  const bottomRaw = useTexture(group.bottom ?? group.top ?? group.side)
  // Rotated sets get their own clones (the cache shares textures by URL).
  const [sideTex, topTex, bottomTex] = useMemo(() => {
    return [sideRaw, topRaw, bottomRaw].map((raw) => {
      const tex = group.rotate ? raw.clone() : raw
      configureBlockTexture(tex)
      if (group.rotate) {
        tex.center.set(0.5, 0.5)
        tex.rotation = Math.PI / 2
      }
      return tex
    })
  }, [sideRaw, topRaw, bottomRaw, group.rotate])

  const ref = useInstances(group.blocks)
  const maps = [sideTex, sideTex, topTex, bottomTex, sideTex, sideTex]

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, group.blocks.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      {maps.map((map, i) => (
        <meshStandardMaterial
          key={i}
          attach={`material-${i}`}
          map={map}
          roughness={1}
          metalness={0}
        />
      ))}
    </instancedMesh>
  )
}
