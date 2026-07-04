import * as THREE from 'three'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { InstancedBlocks, TexturedBlocks } from './blocks/InstancedBlocks'
import { partitionBlocks } from './blocks/textures'
import { groundBlocks } from './zones/ground'
import { gateBlocks, FrontGate } from './zones/FrontGate'
import { workshopBlocks, Workshop } from './zones/Workshop'
import { gymBlocks, GymCorner } from './zones/GymCorner'
import { communityBlocks, CommunityHall } from './zones/CommunityHall'
import { studyBlocks, Study } from './zones/Study'
import { WalkControls } from './WalkControls'
import { useSceneStore } from '../state/sceneStore'
import { ZONES } from '../content/zones'

// Default view: elevated 3/4 angle from the south-east so the opening frame
// shows the gate in the foreground with the plaza campfire and both
// buildings behind it — not a flat field.
const DEFAULT_CAMERA_POS: [number, number, number] = [16, 12.5, 25]
const DEFAULT_TARGET: [number, number, number] = [-0.5, 1.5, 0.5]

const targetVec = new THREE.Vector3()
const posVec = new THREE.Vector3()

/** Flies the camera to a zone preset when the Nav sets focusZone. */
function CameraRig({ controls }: { controls: React.RefObject<OrbitControlsImpl | null> }) {
  const focusZone = useSceneStore((s) => s.focusZone)
  const setFocusZone = useSceneStore((s) => s.setFocusZone)

  useFrame((state, delta) => {
    if (!focusZone || !controls.current) return
    const preset = ZONES[focusZone].camera
    posVec.set(...preset.position)
    targetVec.set(...preset.target)
    // Framerate-independent exponential ease.
    const t = 1 - Math.pow(0.002, delta)
    state.camera.position.lerp(posVec, t)
    controls.current.target.lerp(targetVec, t)
    controls.current.update()
    if (state.camera.position.distanceTo(posVec) < 0.05) setFocusZone(null)
  })

  return null
}

interface SceneProps {
  onReady: () => void
}

/** Orbit mode always starts from the default framing (predictable after a mode switch). */
function OrbitRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const setFocusZone = useSceneStore((s) => s.setFocusZone)
  const camera = useThree((s) => s.camera)

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = 45 // walk mode widens this; restore the diorama framing
    cam.updateProjectionMatrix()
    camera.position.set(...DEFAULT_CAMERA_POS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        target={DEFAULT_TARGET}
        enableDamping
        dampingFactor={0.08}
        minDistance={6}
        maxDistance={55}
        // Keep the camera above the horizon so you can't flip under the island.
        maxPolarAngle={Math.PI / 2.15}
        minPolarAngle={0.15}
        onStart={() => setFocusZone(null)}
      />
      <CameraRig controls={controlsRef} />
    </>
  )
}

export function Scene({ onReady }: SceneProps) {
  const controlMode = useSceneStore((s) => s.controlMode)

  const staticBlocks = useMemo(
    () => [
      ...groundBlocks(),
      ...gateBlocks,
      ...workshopBlocks,
      ...gymBlocks,
      ...communityBlocks,
      ...studyBlocks,
    ],
    [],
  )
  // Blocks whose palette color has a texture render in per-texture instanced
  // groups; the rest stay in the flat-color mesh.
  const { groups, flat } = useMemo(() => partitionBlocks(staticBlocks), [staticBlocks])

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: DEFAULT_CAMERA_POS, fov: 45, near: 0.5, far: 200 }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color('#a5d5ee')
        scene.fog = new THREE.Fog('#c4e2f2', 45, 110)
        onReady()
      }}
    >
      {/* Lighting: soft sky ambient + one warm shadow-casting sun + a cool
          fill from the opposite side so shadow faces never go black. Globals
          sit slightly low so the torch point lights read as warm pools. */}
      <hemisphereLight args={['#cfe8ff', '#8a7455', 0.8]} />
      <directionalLight position={[-14, 16, -8]} intensity={0.45} color="#bcd4e8" />
      <directionalLight
        position={[18, 28, 12]}
        intensity={1.45}
        color="#fff2dd"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
      />
      <InstancedBlocks blocks={flat} />
      <Suspense fallback={null}>
        {groups.map((group) => (
          <TexturedBlocks key={group.key} group={group} />
        ))}
      </Suspense>

      <FrontGate />
      <Workshop />
      <GymCorner />
      <CommunityHall />
      <Study />

      {controlMode === 'orbit' ? <OrbitRig /> : <WalkControls blocks={staticBlocks} />}
    </Canvas>
  )
}
