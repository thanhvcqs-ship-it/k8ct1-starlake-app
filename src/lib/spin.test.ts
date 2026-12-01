import { describe, expect, it } from 'vitest'
import { SPIN_DURATION_MS, countdownSeconds, remainingSpinMs } from './spin'

describe('spin timeline', () => {
  it('lasts exactly 5000 ms', () => {
    expect(SPIN_DURATION_MS).toBe(5000)
  })

  it('counts remaining time down and stops at 0', () => {
    expect(remainingSpinMs(0)).toBe(5000)
    expect(remainingSpinMs(1500)).toBe(3500)
    expect(remainingSpinMs(4999)).toBe(1)
    expect(remainingSpinMs(5000)).toBe(0)
    expect(remainingSpinMs(9000)).toBe(0)
  })

  it('ignores negative elapsed time', () => {
    expect(remainingSpinMs(-200)).toBe(5000)
  })

  it('shows countdown seconds 5 through 0', () => {
    expect(countdownSeconds(5000)).toBe(5)
    expect(countdownSeconds(4001)).toBe(5)
    expect(countdownSeconds(4000)).toBe(4)
    expect(countdownSeconds(1000)).toBe(1)
    expect(countdownSeconds(1)).toBe(1)
    expect(countdownSeconds(0)).toBe(0)
  })
})
