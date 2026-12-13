import { describe, expect, it } from 'vitest'
import { allDone, cheer, missed } from './cheer'

describe('cheer', () => {
  it('has a pun for every number of guesses', () => {
    expect(cheer(1, 0)).toBe('Eagle-eyed!')
    expect(cheer(6, 0)).toBe('Winged it!')
  })

  it('alternates by puzzle number where a count has two', () => {
    expect(cheer(2, 0)).toBe('Owlstanding!')
    expect(cheer(2, 1)).toBe('Egg-cellent!')
  })
})

describe('allDone', () => {
  it('changes with the day and comes round again', () => {
    expect(allDone(0)).not.toBe(allDone(1))
    expect(allDone(3)).toBe(allDone(0))
  })
})

describe('missed', () => {
  it('changes with the day and comes round again', () => {
    expect(missed(0)).toBe('The bird has flown.')
    expect(missed(1)).not.toBe(missed(0))
    expect(missed(3)).toBe(missed(0))
  })
})
