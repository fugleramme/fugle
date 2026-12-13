import { describe, expect, it } from 'vitest'
import { pickLanguage, wikipediaUrl } from './language'

const shipped = ['de', 'en', 'en-GB', 'es', 'es-MX', 'ja', 'no', 'pt', 'pt-PT', 'zh-CN']

describe('pickLanguage', () => {
  it.each([
    ['nb-NO', 'no'],
    ['no', 'no'],
    ['en-US', 'en'],
    ['en-CA', 'en'],
    ['en', 'en'],
    ['en-GB', 'en-GB'],
    ['en-AU', 'en-GB'],
    ['es-MX', 'es-MX'],
    ['es-AR', 'es'],
    ['pt-PT', 'pt-PT'],
    ['pt-BR', 'pt'],
    ['zh', 'zh-CN'],
    ['zh-SG', 'zh-CN'],
    ['zh-Hans-HK', 'zh-CN'],
    ['zh-TW', 'en'],
    ['zh-HK', 'en'],
    ['zh-Hant', 'en'],
  ])('picks %s as %s', (tag, code) => {
    expect(pickLanguage([tag], shipped)).toBe(code)
  })

  it('falls back to English for a language not shipped', () => {
    expect(pickLanguage(['ko-KR'], shipped)).toBe('en')
    expect(pickLanguage([], shipped)).toBe('en')
  })

  it('takes the first language shipped in the list', () => {
    expect(pickLanguage(['ko-KR', 'de-AT', 'ja'], shipped)).toBe('de')
  })
})

describe('wikipediaUrl', () => {
  it.each([
    ['no', 'https://no.wikipedia.org/wiki/Special:Search?search=Turdus%20merula&go=Go'],
    ['en-GB', 'https://en.wikipedia.org/wiki/Special:Search?search=Turdus%20merula&go=Go'],
    ['zh-CN', 'https://zh.wikipedia.org/wiki/Special:Search?search=Turdus%20merula&go=Go'],
  ])('%s', (language, url) => {
    expect(wikipediaUrl('Turdus merula', language)).toBe(url)
  })
})
