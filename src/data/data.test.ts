import { describe, expect, it } from 'vitest'
import { GALLERY_CATEGORIES, GALLERY_PAGE_COUNT, GALLERY_PAGES, pagesForCategory } from './gallery'
import { QUIZ_QUESTIONS, QUIZ_THEMES } from './quiz'
import { TOTAL_UNITS, UNIT_TYPES, unitsForCategory } from './units'

describe('unit data', () => {
  it('totals 656 residential units across all unit types', () => {
    expect(TOTAL_UNITS).toBe(656)
  })

  it('matches the per-category unit counts from the brochure', () => {
    const sum = (cat: Parameters<typeof unitsForCategory>[0]) =>
      unitsForCategory(cat).reduce((s, u) => s + u.count, 0)
    expect(sum('1BR')).toBe(120)
    expect(sum('2BR')).toBe(108)
    expect(sum('3BR')).toBe(336)
    expect(sum('4BR')).toBe(68)
    expect(sum('Penthouse')).toBe(24)
  })

  it('has gross area greater than net area for every unit type', () => {
    for (const u of UNIT_TYPES) {
      expect(u.gross).toBeGreaterThan(u.net)
    }
  })

  it('lists the 3BR types CA through CH', () => {
    const codes = unitsForCategory('3BR').map((u) => u.code)
    expect(codes).toEqual(['3B CA', '3B CB', '3B CC', '3B CD', '3B CE', '3B CF', '3B CG', '3B CH'])
  })

  it('returns every unit type for the All filter', () => {
    expect(unitsForCategory('All')).toHaveLength(UNIT_TYPES.length)
  })
})

describe('quiz data', () => {
  it('has exactly 10 questions with unique ids 1 to 10', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(10)
    expect(QUIZ_QUESTIONS.map((q) => q.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it('gives every question four options and a valid answer index', () => {
    for (const q of QUIZ_QUESTIONS) {
      expect(q.options).toHaveLength(4)
      expect([0, 1, 2, 3]).toContain(q.answer)
      expect(new Set(q.options).size).toBe(4)
      expect(q.explanation.length).toBeGreaterThan(20)
    }
  })

  it('uses only the four declared themes, each with questions', () => {
    for (const theme of QUIZ_THEMES) {
      expect(QUIZ_QUESTIONS.some((q) => q.theme === theme)).toBe(true)
    }
    for (const q of QUIZ_QUESTIONS) {
      expect(QUIZ_THEMES).toContain(q.theme)
    }
  })

  it('splits questions 3 / 2 / 2 / 3 across the themes', () => {
    const count = (theme: (typeof QUIZ_THEMES)[number]) =>
      QUIZ_QUESTIONS.filter((q) => q.theme === theme).length
    expect(count('Overview & Location')).toBe(3)
    expect(count('Scale & Engineering')).toBe(2)
    expect(count('Design & Amenities')).toBe(2)
    expect(count('Floor Plans, Areas & Standards')).toBe(3)
  })
})

describe('gallery data', () => {
  it('covers all 61 pages exactly once', () => {
    expect(GALLERY_PAGES).toHaveLength(GALLERY_PAGE_COUNT)
    expect(GALLERY_PAGES.map((p) => p.page)).toEqual(
      Array.from({ length: GALLERY_PAGE_COUNT }, (_, i) => i + 1),
    )
  })

  it('points each page to images/k8ct1 with two-digit numbering (base-path agnostic)', () => {
    expect(GALLERY_PAGES[0].src).toMatch(/images\/k8ct1\/page-01\.jpg$/)
    expect(GALLERY_PAGES[60].src).toMatch(/images\/k8ct1\/page-61\.jpg$/)
  })

  it('filters by category and returns all pages for All', () => {
    expect(pagesForCategory('All')).toHaveLength(GALLERY_PAGE_COUNT)
    const categorised = GALLERY_CATEGORIES.filter((c) => c !== 'All').reduce(
      (s, c) => s + pagesForCategory(c).length,
      0,
    )
    expect(categorised).toBe(GALLERY_PAGE_COUNT)
  })
})
