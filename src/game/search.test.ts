import { describe, expect, it } from 'vitest'
import { birdList, birds } from './fixtures'
import { search } from './search'
import type { Bird } from './types'

const ids = (found: Bird[]): string[] => found.map((b) => b.id)

describe('search', () => {
  it('finds birds by English, alt and scientific name, ignoring case', () => {
    expect(ids(search(birdList, 'blackbird', 'europe', [], {}, 'en'))).toEqual(['turdus-merula'])
    expect(ids(search(birdList, 'EURASIAN BLACK', 'europe', [], {}, 'en'))).toEqual(['turdus-merula'])
    expect(ids(search(birdList, 'cygnus', 'europe', [], {}, 'en'))).toEqual(['cygnus-olor'])
  })

  it('ignores diacritics in the query and the names', () => {
    expect(ids(search(birdList, 'pateke', 'oceania', [], {}, 'en'))).toEqual(['anas-chlorotis'])
    expect(ids(search(birdList, 'Swän', 'europe', [], {}, 'en'))).toEqual(['cygnus-olor'])
  })

  it('keeps to birds guessable in the puzzle', () => {
    expect(ids(search(birdList, 'robin', 'europe', [], {}, 'en'))).toEqual(['erithacus-rubecula'])
    expect(ids(search(birdList, 'robin', 'north-america', [], {}, 'en'))).toEqual([
      'turdus-migratorius',
    ])
  })

  it('offers every bird in worldwide', () => {
    expect(ids(search(birdList, 'turdus', 'worldwide', [], {}, 'en'))).toEqual([
      'turdus-migratorius',
      'turdus-merula',
    ])
  })

  it('leaves out birds already guessed', () => {
    const found = search(birdList, 'robin', 'worldwide', ['erithacus-rubecula'], {}, 'en')
    expect(ids(found)).toEqual(['turdus-migratorius'])
  })

  it('ranks a name starting with the query, then a word starting with it, then a name holding it', () => {
    // The European Robin shown as "Robin"; "ro" is inside Brown Teal and House Sparrow.
    expect(ids(search(birdList, 'ro', 'worldwide', [], { 'erithacus-rubecula': 'Robin' }, 'en-GB'))).toEqual([
      'erithacus-rubecula',
      'turdus-migratorius',
      'anas-chlorotis',
      'passer-domesticus',
    ])
  })

  it('returns every owl for "owl", a hyphen starting a word', () => {
    expect(ids(search(birdList, 'owl', 'europe', [], {}, 'en'))).toEqual([
      'glaucidium-passerinum',
      'asio-otus',
      'surnia-ulula',
      'strix-aluco',
    ])
  })

  it('returns every match', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ ...birdList[0]!, id: `bird-${i}` }))
    expect(search(many, 'black', 'europe', [], {}, 'en')).toHaveLength(30)
  })

  it('finds the words of the query in any order, all in one name', () => {
    expect(ids(search(birdList, 'owl tawny', 'europe', [], {}, 'en'))).toEqual(['strix-aluco'])
    expect(ids(search(birdList, 'tawny o', 'europe', [], {}, 'en'))).toEqual(['strix-aluco'])
    expect(search(birdList, 'tawny aluco', 'europe', [], {}, 'en')).toEqual([])
  })

  it('orders within a rank by the display name in the player\'s language', () => {
    const swedish = { 'surnia-ulula': 'hökuggla', 'asio-otus': 'hornuggla' }
    expect(ids(search(birdList, 'uggla', 'europe', [], swedish, 'sv'))).toEqual(['asio-otus', 'surnia-ulula'])
    expect(ids(search(birdList, 'uggla', 'europe', [], swedish, 'en'))).toEqual(['surnia-ulula', 'asio-otus'])
  })

  it('matches the display names it is given', () => {
    const norwegian = { 'turdus-merula': 'Svarttrost' }
    expect(ids(search(birdList, 'svart', 'europe', [], norwegian, 'nb'))).toEqual(['turdus-merula'])
  })

  it('keeps the Japanese voicing marks', () => {
    const japanese = { 'cygnus-olor': 'ガン', 'erithacus-rubecula': 'カンムリ' }
    expect(ids(search(birdList, 'ガ', 'europe', [], japanese, 'ja'))).toEqual(['cygnus-olor'])
  })

  it('ignores apostrophes, straight or curled', () => {
    const coopers: Bird = { ...birds.eagle, id: 'astur-cooperii', sci: 'Astur cooperii', en: "Cooper's Hawk" }
    const list = [...birdList, coopers]
    expect(ids(search(list, 'coopers hawk', 'north-america', [], {}, 'en'))).toEqual(['astur-cooperii'])
    expect(ids(search(list, 'cooper’s', 'north-america', [], {}, 'en'))).toEqual(['astur-cooperii'])
    expect(search(list, "'", 'north-america', [], {}, 'en')).toEqual([])
  })

  it('takes a hyphen for a space', () => {
    expect(ids(search(birdList, 'tawny-owl', 'europe', [], {}, 'en'))).toEqual(['strix-aluco'])
    expect(ids(search(birdList, 'pygmy owl', 'europe', [], {}, 'en'))).toEqual(['glaucidium-passerinum'])
    expect(search(birdList, '-', 'europe', [], {}, 'en')).toEqual([])
  })

  it('finds katakana names typed in hiragana', () => {
    expect(ids(search(birdList, 'がん', 'europe', [], { 'cygnus-olor': 'ガン' }, 'ja'))).toEqual(['cygnus-olor'])
  })

  it('ranks every match in the name shown above a match only in the other names', () => {
    // "pa" is inside House Sparrow, and starts Pāteke, the Brown Teal's alt name, and passerinum.
    expect(ids(search(birdList, 'pa', 'worldwide', [], {}, 'en'))).toEqual([
      'passer-domesticus',
      'anas-chlorotis',
      'glaucidium-passerinum',
    ])
  })

  it('finds nothing for an empty query', () => {
    expect(search(birdList, '  ', 'worldwide', [], {}, 'en')).toEqual([])
  })
})
