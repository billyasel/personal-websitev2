import * as THREE from 'three'
import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import { configureBlockTexture } from './blocks/InstancedBlocks'
import { torchUrl } from './blocks/textures'

type Lean = '+x' | '-x' | '+z' | '-z'

// 30° from vertical, tipping the flame away from the wall the base touches.
const LEAN_ANGLE = Math.PI / 6
const LEAN_ROTATION: Record<Lean, [number, number, number]> = {
  '+z': [LEAN_ANGLE, 0, 0],
  '-z': [-LEAN_ANGLE, 0, 0],
  '+x': [0, 0, -LEAN_ANGLE],
  '-x': [0, 0, LEAN_ANGLE],
}

interface TorchProps {
  /** Base of the torch — place it right on the wall face it hangs from. */
  position: [number, number, number]
  /** Direction the torch leans (away from its wall). Omit for upright. */
  lean?: Lean
}

/**
 * Wall/shelf torch: the sprite on two crossed alpha-tested planes, pivoted
 * at its base so it connects to the wall and leans outward. The point light
 * is soft up close and carries further out (low decay, long range).
 */
export function Torch({ position, lean }: TorchProps) {
  const tex = useTexture(torchUrl)
  useMemo(() => configureBlockTexture(tex), [tex])

  const material = (
    <meshStandardMaterial
      map={tex}
      transparent={false}
      alphaTest={0.5}
      side={THREE.DoubleSide}
      emissive="#ffb15e"
      emissiveIntensity={0.9}
      emissiveMap={tex}
      roughness={1}
    />
  )

  return (
    <group position={position} rotation={lean ? LEAN_ROTATION[lean] : undefined}>
      {/* Sprite planes sit above the pivot so the base stays on the wall. */}
      <mesh position={[0, 0.275, 0]}>
        <planeGeometry args={[0.55, 0.55]} />
        {material}
      </mesh>
      <mesh position={[0, 0.275, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.55, 0.55]} />
        {material}
      </mesh>
      <pointLight position={[0, 0.5, 0]} color="#ffa552" intensity={4.5} distance={11} decay={1.6} />
    </group>
  )
}
