export const GALLERY_CATEGORIES = [
  'All',
  'Introduction & Location',
  'Architecture & Landscape',
  'Amenities',
  'Floor Plans',
  'Residences',
] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]

export interface GalleryPage {
  page: number
  category: Exclude<GalleryCategory, 'All'>
  src: string
}

const CATEGORY_RANGES: Record<Exclude<GalleryCategory, 'All'>, number[]> = {
  'Introduction & Location': [...range(1, 11)],
  'Architecture & Landscape': [...range(12, 17), ...range(30, 33)],
  Amenities: [...range(18, 29)],
  'Floor Plans': [34, 35, 36, 38, 41, 45, 46, 48, 49, 52, 55, 56, 59],
  Residences: [37, 39, 40, 42, 43, 44, 47, 50, 51, 53, 54, 57, 58, 60, 61],
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
}

export const GALLERY_PAGE_COUNT = 61

export const GALLERY_PAGES: GalleryPage[] = Object.entries(CATEGORY_RANGES)
  .flatMap(([category, pages]) =>
    pages.map((page) => ({
      page,
      category: category as Exclude<GalleryCategory, 'All'>,
      src: `${import.meta.env.BASE_URL}images/k8ct1/page-${String(page).padStart(2, '0')}.jpg`,
    })),
  )
  .sort((a, b) => a.page - b.page)

export function pagesForCategory(category: GalleryCategory): GalleryPage[] {
  return category === 'All' ? GALLERY_PAGES : GALLERY_PAGES.filter((p) => p.category === category)
}
