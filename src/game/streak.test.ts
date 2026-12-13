import { describe, expect, it } from 'vitest'
import { streak } from './streak'

describe('streak', () => {
  it('counts consecutive days ending today', () => {
    expect(streak([3, 5, 6, 7], 7)).toBe(3)
  })

  it('still counts when the last finished day was yesterday', () => {
    expect(streak([5, 6], 7)).toBe(2)
  })

  it('is 0 when the streak ended two days ago', () => {
    expect(streak([3, 4, 5], 7)).toBe(0)
  })

  it('is 0 with nothing finished', () => {
    expect(streak([], 7)).toBe(0)
  })
})
