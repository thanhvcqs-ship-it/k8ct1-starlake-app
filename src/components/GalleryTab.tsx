import { useCallback, useMemo, useState } from 'react'
import { GALLERY_CATEGORIES, GALLERY_PAGE_COUNT, pagesForCategory, type GalleryCategory } from '../data/gallery'
import { Lightbox } from './Lightbox'

export function GalleryTab() {
  const [category, setCategory] = useState<GalleryCategory>('All')
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [failed, setFailed] = useState<Set<number>>(() => new Set())

  const pages = useMemo(() => pagesForCategory(category), [category])

  const markFailed = useCallback((page: number) => {
    setFailed((prev) => {
      if (prev.has(page)) return prev
      const next = new Set(prev)
      next.add(page)
      return next
    })
  }, [])

  const close = useCallback(() => setOpenIndex(null), [])

  return (
    <div className="gallery">
      <div className="section-head">
        <h2 className="display">Visual Gallery</h2>
        <p className="lead">
          All {GALLERY_PAGE_COUNT} pages of the K8CT1 brochure. Select a page to view it full size.
        </p>
      </div>

      <div className="filter-row" role="group" aria-label="Filter gallery by category">
        {GALLERY_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`chip${category === c ? ' is-active' : ''}`}
            aria-pressed={category === c}
            onClick={() => {
              setCategory(c)
              setOpenIndex(null)
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="grid">
        {pages.map((p, i) => (
          <li key={p.page}>
            <button type="button" className="tile" onClick={() => setOpenIndex(i)} aria-label={`Open page ${p.page}`}>
              {failed.has(p.page) ? (
                <div className="fallback">Page {p.page}</div>
              ) : (
                <img
                  src={p.src}
                  alt=""
                  loading="lazy"
                  onError={() => markFailed(p.page)}
                />
              )}
              <span className="caption">
                Page {String(p.page).padStart(2, '0')} · {p.category}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {openIndex !== null && (
        <Lightbox
          pages={pages}
          index={openIndex}
          failed={failed}
          onClose={close}
          onNavigate={setOpenIndex}
          onImageError={markFailed}
        />
      )}
    </div>
  )
}
