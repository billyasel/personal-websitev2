interface LoadingScreenProps {
  done: boolean
}

/** Full-screen cover shown until the canvas has produced its first frame. */
export function LoadingScreen({ done }: LoadingScreenProps) {
  return (
    <div
      aria-hidden={done}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-stone-950 transition-opacity duration-500
        ${done ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      {/* Chunky voxel-ish spinner: three pulsing blocks. */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="block h-4 w-4 animate-bounce bg-amber-500"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <p className="font-mono text-sm tracking-widest text-stone-400">
        building the world…
      </p>
    </div>
  )
}
