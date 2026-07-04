import { INTERACTABLES, ZONE_ORDER, ZONES } from '../content/zones'

interface FallbackViewProps {
  /** Why we're showing the fallback — changes the header note. */
  reason: 'no-webgl' | 'reduced-motion' | 'manual'
  /** Offer a way back into the 3D scene (hidden when WebGL is unavailable). */
  onShow3D?: () => void
}

/**
 * Plain scrollable portfolio rendering the exact same content as the 3D
 * scene. Shown when WebGL is unavailable, when the visitor prefers reduced
 * motion, or on request via the "Text version" nav button.
 */
export function FallbackView({ reason, onShow3D }: FallbackViewProps) {
  return (
    <main
      data-testid="fallback-view"
      className="min-h-dvh bg-stone-950 px-5 py-10 text-stone-200 sm:px-8"
    >
      <div className="mx-auto max-w-2xl">
        <header className="mb-10 border-b-4 border-amber-500/70 pb-6">
          <h1 className="font-mono text-2xl font-bold text-stone-50 sm:text-3xl">
            Billy Asel
          </h1>
          <p className="mt-2 text-stone-400">
            Second-year Economics &amp; Computer Science student at Williams College —
            building systems, lifting, running, reading, and creating.
          </p>
          <p className="mt-4 font-mono text-xs text-stone-500">
            {reason === 'no-webgl' &&
              'Your browser does not support WebGL, so here is the text version of the site.'}
            {reason === 'reduced-motion' &&
              'Showing the text version because your system prefers reduced motion.'}
            {reason === 'manual' && 'Text version of the interactive 3D site.'}
          </p>
          {onShow3D && (
            <button
              onClick={onShow3D}
              className="mt-4 rounded-lg border border-amber-500/60 px-4 py-2 font-mono text-sm text-amber-300 transition-colors hover:bg-amber-500/10"
            >
              View the 3D version →
            </button>
          )}
        </header>

        {ZONE_ORDER.map((zoneId) => {
          const items = INTERACTABLES.filter((c) => c.zone === zoneId)
          return (
            <section key={zoneId} className="mb-10">
              <h2 className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                {ZONES[zoneId].name}
              </h2>
              <div className="flex flex-col gap-4">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-stone-800 bg-stone-900/60 p-5"
                  >
                    <h3 className="font-mono text-base font-bold text-stone-100">
                      {item.title}
                    </h3>
                    {item.body.map((paragraph, i) => (
                      <p key={i} className="mt-2 text-sm leading-relaxed text-stone-400">
                        {paragraph}
                      </p>
                    ))}
                    {item.links && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.links.map((link) => (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-md border border-stone-700 px-3 py-1.5 font-mono text-xs text-amber-300 transition-colors hover:border-amber-400"
                          >
                            {link.label} →
                          </a>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </main>
  )
}
