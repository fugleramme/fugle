import { describe, expect, it } from 'vitest'
import { birds } from './fixtures'
import { shareAllText, shareText } from './share'

const { blackbird, americanRobin, robin, chaffinch, sparrow, swan, eagle } = birds

describe('shareText', () => {
  it('gives a win its score and the heading for that many guesses', () => {
    const text = shareText('europe', 12, [swan, robin, americanRobin, blackbird], blackbird)
    expect(text).toBe("Fugle 🌍 Europe #12 🐦 4/6\nThat's a hoot!\nhttps://fugle.arnegiacomo.dev")
  })

  it('gives a loss X/6 and the heading for a miss', () => {
    const guesses = [swan, robin, americanRobin, chaffinch, sparrow, eagle]
    const text = shareText('north-america', 3, guesses, blackbird)
    expect(text).toBe('Fugle 🌎 North America #3 🪶 X/6\nThe bird has flown.\nhttps://fugle.arnegiacomo.dev')
  })

  it('names the worldwide puzzle', () => {
    expect(shareText('worldwide', 0, [blackbird], blackbird).split('\n')[0]).toBe(
      'Fugle 🗺️ Worldwide #0 🐦 1/6',
    )
  })
})

describe('shareAllText', () => {
  it('gives each finished puzzle a line under one heading', () => {
    const text = shareAllText(12, [
      { puzzle: 'europe', guesses: [swan, blackbird], answer: blackbird },
      { puzzle: 'oceania', guesses: [swan, swan, swan, swan, swan, swan], answer: blackbird },
    ])
    expect(text).toBe('Fugle #12\n🌍 Europe 🐦 2/6\n🌏 Oceania 🪶 X/6\nhttps://fugle.arnegiacomo.dev')
  })
})
