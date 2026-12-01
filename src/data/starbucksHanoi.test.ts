import { describe, expect, it } from 'vitest'
import { STARBUCKS_HANOI_MENU, SIZE_ADD_VND, calcItemPriceVnd } from './starbucksHanoi'

describe('Starbucks Hanoi menu', () => {
  it('has 12 unique items', () => {
    expect(STARBUCKS_HANOI_MENU).toHaveLength(12)
    expect(new Set(STARBUCKS_HANOI_MENU.map((i) => i.id)).size).toBe(12)
  })

  it('prices size-based drinks with Tall as the base price', () => {
    const latte = STARBUCKS_HANOI_MENU.find((i) => i.id === 'sb-latte')!
    expect(calcItemPriceVnd(latte, 'Tall')).toBe(75000)
    expect(calcItemPriceVnd(latte, 'Grande')).toBe(85000)
    expect(calcItemPriceVnd(latte, 'Venti')).toBe(95000)
  })

  it('ignores size for bakery items', () => {
    const croissant = STARBUCKS_HANOI_MENU.find((i) => i.id === 'sb-croissant')!
    expect(calcItemPriceVnd(croissant, 'Venti')).toBe(45000)
  })

  it('uses the documented size add-ons', () => {
    expect(SIZE_ADD_VND).toEqual({ Tall: 0, Grande: 10000, Venti: 20000 })
  })
})
