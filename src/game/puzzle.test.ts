import { describe, expect, it } from 'vitest'
import { puzzles } from './fixtures'
import { dayOf, msToNextPuzzle, puzzleNumber } from './puzzle'

const EPOCH = '2026-12-12'

describe('puzzleNumber', () => {
  it('is 0 all through the epoch date', () => {
    expect(puzzleNumber(new Date(2026, 11, 12, 0, 0), EPOCH)).toBe(0)
    expect(puzzleNumber(new Date(2026, 11, 12, 23, 59), EPOCH)).toBe(0)
  })

  it('changes at local midnight', () => {
    expect(puzzleNumber(new Date(2026, 11, 13, 0, 0), EPOCH)).toBe(1)
  })

  it('is 0 on a clock set before the epoch', () => {
    expect(puzzleNumber(new Date(2026, 11, 11, 20, 0), EPOCH)).toBe(0)
  })

  it('counts whole days across a daylight saving change', () => {
    expect(puzzleNumber(new Date(2027, 2, 29, 0, 30), EPOCH)).toBe(107)
    expect(puzzleNumber(new Date(2027, 10, 1, 23, 30), EPOCH)).toBe(324)
  })
})

describe('msToNextPuzzle', () => {
  it('counts to the next local midnight', () => {
    expect(msToNextPuzzle(new Date(2026, 11, 12, 23, 0))).toBe(60 * 60 * 1000)
    expect(msToNextPuzzle(new Date(2026, 11, 12, 23, 59, 59, 999))).toBe(1)
  })
})

describe('dayOf', () => {
  it('returns the day at the puzzle number', () => {
    expect(dayOf(puzzles, 'europe', 1)).toEqual({ bird: 'erithacus-rubecula', plate: 'b2.webp' })
  })

  it('wraps around past the end of the list', () => {
    expect(dayOf(puzzles, 'europe', 4).bird).toBe('erithacus-rubecula')
    expect(dayOf(puzzles, 'worldwide', 9).bird).toBe('cygnus-olor')
  })
})
