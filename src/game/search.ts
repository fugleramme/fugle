import type { Bird, Puzzle } from './types'

const NO_MATCH = 3

/**
 * Birds still guessable in `puzzle` with a name - display name, English name, alt name or scientific name -
 * holding every word of `query`, ignoring case, diacritics and apostrophes, a hyphen taken for a space. Best
 * first: a display name starting with the query, then one with a word starting with it, then one holding it
 * anywhere; after every display-name match, the matches in the other names, in the same three ranks. Within each,
 * by display name in the order of `language`. `names` maps bird id to display name; a bird missing from it uses
 * its English name.
 */
export function search(
  birds: readonly Bird[],
  query: string,
  puzzle: Puzzle,
  guessed: readonly string[],
  names: Readonly<Record<string, string>>,
  language: string,
): Bird[] {
  const q = fold(query).trim()
  if (q === '') return []
  const words = q.split(/\s+/)
  const shown = (b: Bird): string => names[b.id] ?? b.en
  const birdRank = (bird: Bird): number => {
    const rank = nameRank(fold(shown(bird)), q, words)
    if (rank < NO_MATCH) return rank
    return NO_MATCH + Math.min(...[bird.en, ...bird.alt, bird.sci].map((n) => nameRank(fold(n), q, words)))
  }
  const ranked = birds
    .filter((b) => (puzzle === 'worldwide' || b.regions.includes(puzzle)) && !guessed.includes(b.id))
    .map((bird) => ({ bird, rank: birdRank(bird) }))
    .filter((r) => r.rank < 2 * NO_MATCH)
  const order = new Intl.Collator(language).compare
  return ranked.sort((a, b) => a.rank - b.rank || order(shown(a.bird), shown(b.bird))).map((r) => r.bird)
}

/** How well `name` holds the query: whole, or word by word, where the worst word counts. */
function nameRank(name: string, query: string, words: readonly string[]): number {
  return Math.min(rank(name, query), Math.max(...words.map((w) => rank(name, w))))
}

/** 0 when `name` starts with `part`, 1 when one of its words does, 2 when it holds it anywhere. */
function rank(name: string, part: string): number {
  if (name.startsWith(part)) return 0
  if (name.split(' ').some((w) => w.startsWith(part))) return 1
  return name.includes(part) ? 2 : NO_MATCH
}

function fold(text: string): string {
  // Japanese voicing marks and the long-vowel mark are diacritics to Unicode, but they make a different word.
  // The names are katakana; hiragana, as a keyboard shows a word while composing it, folds to it.
  return text
    .normalize('NFD')
    .replace(/(?![゙゚ー])\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/-/g, ' ')
    .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
}
