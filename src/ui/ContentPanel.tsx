import { useEffect, useRef } from 'react'
import { getContent, ZONES } from '../content/zones'
import { useSceneStore } from '../state/sceneStore'

/**
 * Slide-in content panel: right-hand drawer on desktop, bottom sheet on
 * mobile. Fully keyboard-closable (Escape) and animated with CSS
 * transitions so it also respects prefers-reduced-motion via globals.
 */
export function ContentPanel() {
  const selectedId = useSceneStore((s) => s.selectedId)
  const select = useSceneStore((s) => s.select)
  // Hold the last shown content so the panel keeps its text while sliding out.
  const lastContent = useRef(selectedId ? getContent(selectedId) : undefined)
  if (selectedId) lastContent.current = getContent(selectedId)
  const content = lastContent.current
  const open = selectedId !== null && content !== undefined

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') select(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, select])

  return (
    <>
      {/* Click-away backdrop (transparent; scene stays visible). */}
      {open && (
        <button
          aria-label="Close panel"
          className="fixed inset-0 z-30 cursor-default bg-black/10"
          onClick={() => select(null)}
        />
      )}
      <aside
        role="dialog"
        aria-modal="false"
        aria-hidden={!open}
        aria-label={content?.title ?? 'Content panel'}
        className={`fixed z-40 bg-stone-900/95 text-stone-100 shadow-2xl backdrop-blur transition-transform duration-300 ease-out
          inset-x-0 bottom-0 max-h-[70dvh] rounded-t-2xl border-t-4
          sm:inset-x-auto sm:inset-y-0 sm:bottom-auto sm:right-0 sm:max-h-none sm:h-full sm:w-[400px] sm:max-w-[85vw] sm:rounded-none sm:border-t-0 sm:border-l-4
          border-amber-500/80
          ${open ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-y-0 sm:translate-x-full'}`}
      >
        {content && (
          <div className="flex h-full max-h-[70dvh] flex-col overflow-hidden sm:max-h-none">
            <header className="flex items-start justify-between gap-4 border-b border-stone-700 px-6 pb-4 pt-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-400">
                  {ZONES[content.zone].name}
                </p>
                <h2 className="mt-1 font-mono text-lg font-bold leading-snug">
                  {content.title}
                </h2>
              </div>
              <button
                onClick={() => select(null)}
                aria-label="Close"
                className="rounded-md border border-stone-600 px-2.5 py-1 font-mono text-sm text-stone-300 transition-colors hover:border-amber-400 hover:text-amber-300"
              >
                ✕
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {content.body.map((paragraph, i) => (
                <p key={i} className="mb-4 text-[15px] leading-relaxed text-stone-300">
                  {paragraph}
                </p>
              ))}
              {content.links && content.links.length > 0 && (
                <div className="mt-6 flex flex-col gap-2">
                  {content.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-stone-700 bg-stone-800/80 px-4 py-2.5 font-mono text-sm text-amber-300 transition-colors hover:border-amber-400 hover:bg-stone-800"
                    >
                      {link.label} →
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
