import { describe, expect, it } from 'vitest'
import { compare, weightText } from './compare'
import { birds } from './fixtures'

const { blackbird, americanRobin, robin, chaffinch, sparrow, swan, brownTeal, eagle } = birds

describe('compare', () => {
  it('matches everything for the answer itself', () => {
    expect(compare(blackbird, blackbird, 'worldwide')).toEqual({
      weight: 'match',
      group: 'family',
      habitat: 'match',
      food: 'match',
      continents: 'same',
    })
  })

  it('says where the answer weighs relative to the guess', () => {
    expect(compare(robin, blackbird, 'europe').weight).toBe('higher')
    expect(compare(swan, blackbird, 'europe').weight).toBe('lower')
  })

  it('matches weights that display the same', () => {
    const heavier = { ...eagle, mass: 4740 }
    expect(compare(eagle, heavier, 'worldwide').weight).toBe('match')
  })

  it('grades the group by family, then order', () => {
    expect(compare(americanRobin, blackbird, 'europe').group).toBe('family')
    expect(compare(robin, blackbird, 'europe').group).toBe('order')
    expect(compare(swan, blackbird, 'europe').group).toBe('none')
  })

  it('grades habitat and food', () => {
    expect(compare(chaffinch, blackbird, 'europe')).toMatchObject({ habitat: 'match', food: 'miss' })
    expect(compare(brownTeal, blackbird, 'europe')).toMatchObject({ habitat: 'miss', food: 'match' })
  })

  it('grades continents in worldwide only', () => {
    expect(compare(chaffinch, blackbird, 'worldwide').continents).toBe('same')
    expect(compare(sparrow, blackbird, 'worldwide').continents).toBe('some')
    expect(compare(eagle, blackbird, 'worldwide').continents).toBe('none')
    expect(compare(eagle, blackbird, 'europe')).not.toHaveProperty('continents')
  })
})

describe('weightText', () => {
  it('shows whole grams below 1000', () => {
    expect(weightText(18)).toBe('18 g')
    expect(weightText(999)).toBe('999 g')
  })

  it('shows kilograms with one decimal from 1000', () => {
    expect(weightText(1000)).toBe('1.0 kg')
    expect(weightText(1234)).toBe('1.2 kg')
    expect(weightText(10600)).toBe('10.6 kg')
  })

  it('switches to kilograms when the grams round to 1000', () => {
    expect(weightText(999.6)).toBe('1.0 kg')
  })
})
