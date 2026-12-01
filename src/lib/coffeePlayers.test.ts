import { describe, expect, it } from 'vitest'
import { COFFEE_PLAYERS, KIM_FIXED_CONTRIBUTION_VND, KIM_PLAYER_ID } from '../data/coffeePlayers'
import { formatMoneyVnd, pickTwoPayersByLadder } from './coffeeBill'

const EXPECTED_NAMES = [
  'Kim',
  'Thanh',
  'Nam',
  'Giang',
  'Quang',
  'Hieu',
  'Thinh',
  'Nhung',
  'Cuc',
  'My Linh',
  'Kieu Linh',
]

describe('default coffee players', () => {
  it('contains exactly the 11 players in the required order', () => {
    expect(COFFEE_PLAYERS.map((p) => p.name)).toEqual(EXPECTED_NAMES)
  })

  it('has unique ids', () => {
    expect(new Set(COFFEE_PLAYERS.map((p) => p.id)).size).toBe(COFFEE_PLAYERS.length)
  })

  it("defines Kim's fixed contribution as 500,000 VND", () => {
    expect(KIM_PLAYER_ID).toBe('p-kim')
    expect(KIM_FIXED_CONTRIBUTION_VND).toBe(500000)
  })
})

describe('pickTwoPayersByLadder with the 11 default players', () => {
  const ids = COFFEE_PLAYERS.map((p) => p.id)

  it('returns two distinct payers, both from the player list, for many seeds', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { twoPayers } = pickTwoPayersByLadder(ids, seed)
      expect(twoPayers).not.toBeNull()
      const [p1, p2] = twoPayers!
      expect(p1).not.toBe(p2)
      expect(ids).toContain(p1)
      expect(ids).toContain(p2)
    }
  })

  it('uses the default seed without errors', () => {
    const { twoPayers, numRows } = pickTwoPayersByLadder(ids, 20261201 + 971)
    expect(twoPayers).not.toBeNull()
    expect(numRows).toBe(13)
  })
})

describe('2-payer pool (Kim excluded)', () => {
  const pool = COFFEE_PLAYERS.filter((p) => p.id !== KIM_PLAYER_ID).map((p) => p.id)

  it('has 10 players and never includes Kim', () => {
    expect(pool).toHaveLength(10)
    expect(pool).not.toContain(KIM_PLAYER_ID)
  })

  it('picks two distinct non-Kim payers for many seeds', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { twoPayers } = pickTwoPayersByLadder(pool, seed)
      expect(twoPayers).not.toBeNull()
      const [p1, p2] = twoPayers!
      expect(p1).not.toBe(p2)
      expect(p1).not.toBe(KIM_PLAYER_ID)
      expect(p2).not.toBe(KIM_PLAYER_ID)
    }
  })
})

describe('formatMoneyVnd', () => {
  it('formats with comma thousands separators and the ₫ sign', () => {
    expect(formatMoneyVnd(500000)).toBe('500,000 ₫')
    expect(formatMoneyVnd(1234567)).toBe('1,234,567 ₫')
  })
})
