// One list per number of guesses, first guess first.
const CHEERS: readonly (readonly string[])[] = [
  ['Eagle-eyed!'],
  ['Owlstanding!', 'Egg-cellent!'],
  ['Impeckable!', 'Talon-ted!'],
  ["That's a hoot!", 'A feather in your cap!'],
  ["Owl's well that ends well."],
  ['Winged it!'],
]

/** The result dialog's heading: a bird pun for how many `guesses` it took. `number`, the puzzle's, picks among them. */
export function cheer(guesses: number, number: number): string {
  const options = CHEERS[guesses - 1] ?? ['Correct!']
  return options[number % options.length] ?? 'Correct!'
}

const ALL_DONE: readonly string[] = [
  "That's the whole flock: all four done for today.",
  'All four done. Time to roost until tomorrow.',
  "You've flown through all four. Fly back tomorrow.",
]

/** What stands where the other puzzles would be offered, once all four are finished. `number` is the day's. */
export function allDone(number: number): string {
  return ALL_DONE[number % ALL_DONE.length] ?? ''
}

const MISSED: readonly string[] = ['The bird has flown.', 'This one flew the coop.', 'A wild goose chase.']

/** The dialog's heading for a puzzle that was not solved. `number` is the day's. */
export function missed(number: number): string {
  return MISSED[number % MISSED.length] ?? ''
}
