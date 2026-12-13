import { modal } from './dialog'
import { el } from './dom'

const LEGEND: readonly (readonly [string, string, string])[] = [
  ['↑', '', 'The answer is heavier'],
  ['↓', '', 'The answer is lighter'],
  ['✓', 'yes', 'The same. Group: same family'],
  ['◐', 'half', 'Group: same order. Continents: some shared'],
  ['✗', 'no', 'Different. Continents: none shared'],
]

export function helpDialog(): HTMLDialogElement {
  return modal(
    'help-dialog',
    'How to play',
    el(
      'ol',
      '',
      el('li', '', 'Guess the bird in six tries. The picture shows more with every guess.'),
      el('li', '', 'Each guess shows how that bird compares to the answer: weight, group, habitat, food.'),
      el('li', '', 'A new bird every day, in each region.'),
    ),
    el('ul', 'legend', ...LEGEND.map(([symbol, tone, text]) => el('li', '', el('span', `symbol ${tone}`, symbol), text))),
  )
}
