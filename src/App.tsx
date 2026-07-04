import { useMemo, useState } from 'react'
import { Scene } from './scene/Scene'
import { ContentPanel } from './ui/ContentPanel'
import { LoadingScreen } from './ui/LoadingScreen'
import { Nav } from './ui/Nav'
import { FallbackView } from './ui/FallbackView'
import { WalkHud } from './ui/WalkHud'

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

type ViewMode = '3d' | 'fallback'

export default function App() {
  const hasWebgl = useMemo(webglAvailable, [])
  const reducedMotion = useMemo(prefersReducedMotion, [])
  // Reduced-motion visitors get the calm text version by default but can
  // opt into the 3D scene; without WebGL there is no opting in.
  const [mode, setMode] = useState<ViewMode>(
    !hasWebgl || reducedMotion ? 'fallback' : '3d',
  )
  const [sceneReady, setSceneReady] = useState(false)

  if (mode === 'fallback') {
    return (
      <FallbackView
        reason={!hasWebgl ? 'no-webgl' : reducedMotion ? 'reduced-motion' : 'manual'}
        onShow3D={hasWebgl ? () => setMode('3d') : undefined}
      />
    )
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-stone-950">
      <Scene onReady={() => setSceneReady(true)} />
      <Nav onShowTextVersion={() => setMode('fallback')} />
      <WalkHud />
      <ContentPanel />
      <LoadingScreen done={sceneReady} />
    </div>
  )
}
