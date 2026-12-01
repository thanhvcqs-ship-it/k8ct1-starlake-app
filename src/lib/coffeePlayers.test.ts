import { describe, expect, it } from 'vitest'
import { COFFEE_PLAYERS } from '../data/coffeePlayers'
import { pickTwoPayersByLadder } from './coffeeBill'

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
