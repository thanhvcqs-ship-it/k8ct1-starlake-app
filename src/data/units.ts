export type UnitCategory = '1BR' | '2BR' | '3BR' | '4BR' | 'Penthouse'

export interface UnitType {
  code: string
  category: UnitCategory
  towers: string
  count: number
  levels: string
  net: number
  gross: number
  highlight: string
}

export const UNIT_CATEGORIES: readonly ('All' | UnitCategory)[] = [
  'All',
  '1BR',
  '2BR',
  '3BR',
  '4BR',
  'Penthouse',
]

const THREE_BED_HIGHLIGHT = 'Entrance partition door'

export const UNIT_TYPES: UnitType[] = [
  // 1BR (~18% share)
  { code: '1B CA', category: '1BR', towers: 'Towers C & D', count: 80, levels: '4–20F', net: 48.97, gross: 56.18, highlight: 'Executive Suite layout for global executives' },
  { code: '1B CB', category: '1BR', towers: 'Towers C & D', count: 40, levels: '4–20F', net: 47.41, gross: 53.49, highlight: 'Executive Suite layout for global executives' },
  // 2BR (~16% share)
  { code: '2B CA', category: '2BR', towers: 'Towers A, B & D', count: 68, levels: '4–20F', net: 84.43, gross: 95.34, highlight: 'Rare collection, Cosmopolitan Residences' },
  { code: '2B CB', category: '2BR', towers: 'Towers A, B & D', count: 40, levels: '4–20F', net: 84.26, gross: 94.15, highlight: 'Rare collection, Cosmopolitan Residences' },
  // 3BR (~51% core share)
  { code: '3B CA', category: '3BR', towers: 'Towers A, B, C & D', count: 40, levels: '4–20F', net: 112.23, gross: 124.9, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CB', category: '3BR', towers: 'Towers A, B, C & D', count: 40, levels: '4–20F', net: 111.63, gross: 124.67, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CC', category: '3BR', towers: 'Towers A, B, C & D', count: 40, levels: '4–20F', net: 113.48, gross: 126.26, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CD', category: '3BR', towers: 'Towers A, B, C & D', count: 40, levels: '4–20F', net: 114.47, gross: 126.14, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CE', category: '3BR', towers: 'Towers A, B, C & D', count: 34, levels: '4–20F', net: 107.63, gross: 120.71, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CF', category: '3BR', towers: 'Towers A, B, C & D', count: 34, levels: '4–20F', net: 108.74, gross: 121.03, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CG', category: '3BR', towers: 'Towers A, B, C & D', count: 40, levels: '4–20F', net: 110.01, gross: 122.29, highlight: THREE_BED_HIGHLIGHT },
  { code: '3B CH', category: '3BR', towers: 'Towers A, B, C & D', count: 68, levels: '4–20F', net: 111.9, gross: 124.68, highlight: THREE_BED_HIGHLIGHT },
  // 4BR (~10% share)
  { code: '4B CA', category: '4BR', towers: 'Towers A & B', count: 68, levels: '4–20F', net: 143.92, gross: 159.45, highlight: 'Limited edition with West Lake panorama' },
  // Penthouse (~4% share)
  { code: 'PENT CA', category: 'Penthouse', towers: 'Towers A & B', count: 12, levels: '21–23F', net: 229.37, gross: 254.43, highlight: 'Bespoke interior design concept' },
  { code: 'PENT CB', category: 'Penthouse', towers: 'Per master plan', count: 6, levels: '21–23F', net: 221.72, gross: 246.02, highlight: 'Bespoke interior design concept' },
  { code: 'PENT CC', category: 'Penthouse', towers: 'Towers C & D', count: 6, levels: '21–23F', net: 221.83, gross: 246.22, highlight: 'Bespoke interior design concept' },
]

export const TOTAL_UNITS = UNIT_TYPES.reduce((sum, u) => sum + u.count, 0)

export const PENTHOUSE_CONCEPTS = [
  'Refined Signature Luxury',
  'Modern Monochrome Luxury',
  'Contemporary Luxury',
] as const

export function unitsForCategory(category: 'All' | UnitCategory): UnitType[] {
  return category === 'All' ? UNIT_TYPES : UNIT_TYPES.filter((u) => u.category === category)
}
