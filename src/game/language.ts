const ENGLISH = 'en'

// English outside the US and Canada gets British names. Plain `en` is the default English.
const AMERICAN = ['en', 'en-us', 'en-ca']
// OpenFauna's Chinese names are Simplified, filed as `zh-CN`. A Traditional reader (zh-TW, zh-HK, zh-Hant) stays
// on English rather than read them under a Chinese flag.
const SIMPLIFIED = ['zh', 'zh-cn', 'zh-sg']
// Norwegian browsers report Bokmål (`nb`) or Nynorsk (`nn`); OpenFauna has one list, filed as `no`.
const SAME_AS: Readonly<Record<string, string>> = { nb: 'no', nn: 'no' }

/**
 * The first of the browser's `preferred` languages that is `shipped`, by exact match and then by base language,
 * else English.
 */
export function pickLanguage(preferred: readonly string[], shipped: readonly string[]): string {
  for (const tag of preferred) {
    const found = candidates(tag.toLowerCase())
      .map((wanted) => shipped.find((code) => code.toLowerCase() === wanted))
      .find((code) => code !== undefined)
    if (found) return found
  }
  return ENGLISH
}

function candidates(tag: string): string[] {
  const base = tag.split('-')[0] ?? tag
  if (base === 'en') return AMERICAN.includes(tag) ? [ENGLISH] : ['en-gb']
  if (base === 'zh') return SIMPLIFIED.includes(tag) || tag.startsWith('zh-hans') ? ['zh-cn'] : [tag]
  return [tag, SAME_AS[base] ?? base]
}

/**
 * The species' article on Wikipedia in the player's language. Most Wikipedias redirect a scientific name to the
 * article; `go` follows that redirect, and where there is none the player lands on the search results for it.
 */
export function wikipediaUrl(sci: string, language: string): string {
  const host = language.toLowerCase().split('-')[0] ?? ENGLISH
  return `https://${host}.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(sci)}&go=Go`
}
