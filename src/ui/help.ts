import { modal } from './dialog'
import { el } from './dom'

const LEGEND: readonly (readonly [string, string, string])[] = [
  ['↑', '', 'The answer is heavier'],
  ['↓', '', 'The answer is lighter'],
  ['✓', 'yes', 'The same. Group: same family'],
  ['◐', 'half', 'Group: same order. Continents: some shared'],
  ['✗', 'no', 'Different. Continents: none shared'],
]

function rules(): HTMLElement {
  return el(
    'ol',
    '',
    el('li', '', 'Guess the bird in six tries. The picture shows more with every guess.'),
    el('li', '', 'Each guess shows how that bird compares to the answer: weight, group, habitat, food.'),
    el('li', '', 'A new bird every day, in each region.'),
  )
}

export function helpDialog(): HTMLDialogElement {
  return modal(
    'help-dialog',
    'How to play',
    rules(),
    el('ul', 'legend', ...LEGEND.map(([symbol, tone, text]) => el('li', '', el('span', `symbol ${tone}`, symbol), text))),
  )
}

export type Choice = { readonly value: string; readonly label: string }

/**
 * The first visit's dialog: the region and the language of the bird names, each starting on the guess made for
 * the player, then how to play. `done` gets the two choices when the dialog closes, whichever way it closes.
 */
export function welcomeDialog(
  regions: readonly Choice[],
  region: string,
  languages: readonly Choice[],
  language: string,
  done: (region: string, language: string) => void,
): HTMLDialogElement {
  const picker = (title: string, choices: readonly Choice[], current: string): [HTMLElement, HTMLSelectElement] => {
    const select = document.createElement('select')
    for (const choice of choices) select.add(new Option(choice.label, choice.value, false, choice.value === current))
    return [el('label', 'pick', title, select), select]
  }
  const [regionPick, regionSelect] = picker('Region', regions, region)
  const [languagePick, languageSelect] = picker('Bird names', languages, language)
  const play = el('button', 'share', 'Play')
  const dialog = modal(
    'welcome-dialog',
    'Welcome to Fugle',
    el('p', 'welcome-lead', 'Pick your region and language. Both can be changed any time.'),
    regionPick,
    languagePick,
    rules(),
    play,
  )
  play.addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => done(regionSelect.value, languageSelect.value))
  return dialog
}
