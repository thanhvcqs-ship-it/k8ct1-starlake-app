import { useEffect } from 'react'
import type { GalleryPage } from '../data/gallery'

interface LightboxProps {
  pages: GalleryPage[]
  index: number
  failed: ReadonlySet<number>
  onClose: () => void
  onNavigate: (nextIndex: number) => void
  onImageError: (page: number) => void
}

export function Lightbox({ pages, index, failed, onClose, onNavigate, onImageError }: LightboxProps) {
  const current = pages[index]
  const last = pages.length - 1

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && index < last) onNavigate(index + 1)
      if (e.key === 'ArrowLeft' && index > 0) onNavigate(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, last, onClose, onNavigate])

  if (!current) return null

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" onClick={onClose}>
      <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-bar">
          <span>
            Page {current.page} of {pages.length} · {current.category}
          </span>
          <button type="button" className="ghost" onClick={onClose} aria-label="Close viewer">
            Close ✕
          </button>
        </div>

        {failed.has(current.page) ? (
          <div className="fallback large">Image unavailable for page {current.page}</div>
        ) : (
          <img
            key={current.src}
            src={current.src}
            alt={`Starlake The Prime K8CT1, page ${current.page}`}
            onError={() => onImageError(current.page)}
          />
        )}

        <div className="lightbox-nav">
          <button type="button" className="ghost" onClick={() => onNavigate(index - 1)} disabled={index === 0}>
            ← Previous
          </button>
          <button type="button" className="ghost" onClick={() => onNavigate(index + 1)} disabled={index === last}>
            Next →
          </button>
        </div>
      </div>
    </div>
  )
}
