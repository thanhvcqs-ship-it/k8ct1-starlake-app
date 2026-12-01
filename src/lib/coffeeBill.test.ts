import { describe, expect, it } from 'vitest'
import {
  calculateExactCoffeeBill,
  pickTwoPayersByLadder,
  type CoffeeOrderItem,
} from './coffeeBill'

const orders: CoffeeOrderItem[] = [
  { id: 'o1', playerId: 'A', itemName: 'Caffè Latte', size: 'Grande', quantity: 2, unitPriceVnd: 85000 },
  { id: 'o2', playerId: 'B', itemName: 'Butter Croissant', size: 'Tall', quantity: 1, unitPriceVnd: 45000 },
]

describe('calculateExactCoffeeBill', () => {
  it('sums items, applies discount, then VAT', () => {
    const r = calculateExactCoffeeBill({
      orders,
      discountVnd: 20000,
      vatPercent: 10,
      leaderPaidVnd: 0,
      payer1Id: null,
      payer2Id: null,
    })
    expect(r.itemsTotalVnd).toBe(215000)
    expect(r.discountVnd).toBe(20000)
    expect(r.vatVnd).toBe(19500)
    expect(r.grandTotalVnd).toBe(214500)
  })

  it('clamps discount to the items total', () => {
    const r = calculateExactCoffeeBill({
      orders,
      discountVnd: 999999,
      vatPercent: 0,
      leaderPaidVnd: 0,
      payer1Id: null,
      payer2Id: null,
    })
    expect(r.discountVnd).toBe(215000)
    expect(r.grandTotalVnd).toBe(0)
  })

  it('splits the remaining amount exactly between two payers', () => {
    const r = calculateExactCoffeeBill({
      orders,
      discountVnd: 0,
      vatPercent: 0,
      leaderPaidVnd: 100000,
      payer1Id: 'A',
      payer2Id: 'B',
      payer1Percent: 40,
    })
    expect(r.remainingVnd).toBe(115000)
    expect(r.payer1AmountVnd).toBe(46000)
    expect(r.payer2AmountVnd).toBe(69000)
    expect(r.isExact).toBe(true)
  })

  it('does not assign payers when the pair is invalid or identical', () => {
    const same = calculateExactCoffeeBill({
      orders,
      discountVnd: 0,
      vatPercent: 0,
      leaderPaidVnd: 0,
      payer1Id: 'A',
      payer2Id: 'A',
    })
    expect(same.payer1Id).toBeNull()
    expect(same.payer2Id).toBeNull()
    expect(same.payer1AmountVnd + same.payer2AmountVnd).toBe(0)
    expect(same.isExact).toBe(false)
  })

  it('reports isExact false when no valid payer pair covers the remainder', () => {
    const r = calculateExactCoffeeBill({
      orders,
      discountVnd: 0,
      vatPercent: 0,
      leaderPaidVnd: 0,
      payer1Id: null,
      payer2Id: null,
    })
    expect(r.remainingVnd).toBe(215000)
    expect(r.isExact).toBe(false)
  })

  it('always leaves the total covered exactly when the split is valid', () => {
    for (const pct of [0, 1, 33, 50, 67, 100]) {
      const r = calculateExactCoffeeBill({
        orders,
        discountVnd: 7777,
        vatPercent: 8,
        leaderPaidVnd: 12345,
        payer1Id: 'A',
        payer2Id: 'B',
        payer1Percent: pct,
      })
      expect(r.leaderPaidVnd + r.payer1AmountVnd + r.payer2AmountVnd).toBe(r.grandTotalVnd)
      expect(r.isExact).toBe(true)
    }
  })
})

describe('pickTwoPayersByLadder', () => {
  it('returns no payers with fewer than three players', () => {
    expect(pickTwoPayersByLadder(['A', 'B'], 1).twoPayers).toBeNull()
  })

  it('picks two distinct active players', () => {
    const ids = ['A', 'B', 'C', 'D', 'E']
    for (let seed = 1; seed <= 50; seed++) {
      const { twoPayers } = pickTwoPayersByLadder(ids, seed)
      expect(twoPayers).not.toBeNull()
      const [p1, p2] = twoPayers!
      expect(ids).toContain(p1)
      expect(ids).toContain(p2)
      expect(p1).not.toBe(p2)
    }
  })

  it('is deterministic for the same seed', () => {
    const ids = ['A', 'B', 'C', 'D']
    expect(pickTwoPayersByLadder(ids, 42)).toEqual(pickTwoPayersByLadder(ids, 42))
  })

  it('never places two rungs next to each other on the same row', () => {
    const { rungs } = pickTwoPayersByLadder(['A', 'B', 'C', 'D', 'E', 'F'], 7)
    for (const r of rungs) {
      expect(rungs.some((o) => o.row === r.row && o.col === r.col + 1)).toBe(false)
    }
  })
})
