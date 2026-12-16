import { guess, isFinished, isWon, MAX_GUESSES, newGame, unfinished, type GameState } from '../game/game'
import { pickLanguage } from '../game/language'
import { dayOf, puzzleNumber } from '../game/puzzle'
import { search } from '../game/search'
import { allDone, cheer, missed } from '../game/cheer'
import { weightText } from '../game/compare'
import { PUZZLE_EMOJI, PUZZLE_NAMES, shareAllText, shareText, type Result } from '../game/share'
import { streak } from '../game/streak'
import type { Bird, Languages, Puzzle, Puzzles } from '../game/types'
import { KEY, loadSaved, storeSaved, withGame, type Saved } from '../state/saved'
import { defaultPuzzle } from '../state/zones'
import { version } from '../../package.json'
import { creditsDialog, FRAME } from './credits'
import { el, link, newTab } from './dom'
import { countdownText, endScreen, otherPuzzles, type Shares, type Stats } from './end'
import { picture, reveal } from './reveal'
import { helpDialog, welcomeDialog } from './help'
import { iconButton, menu, setCurrent, setNotes } from './menu'
import { confetti, resultDialog } from './result'
import { clueRows, continentsEmoji, continentsText, guessRows } from './rows'
import './style.css'

type Data = {
  readonly birds: readonly Bird[]
  readonly byId: ReadonlyMap<string, Bird>
  readonly puzzles: Puzzles
  readonly languages: Readonly<Languages>
}

type Language = {
  readonly code: string
  readonly names: Readonly<Record<string, string>> // bird id -> display name
}

type State = {
  readonly saved: Saved
  readonly puzzle: Puzzle
  readonly query: string
  readonly active: number // highlighted suggestion
  readonly language: Language
}

const PUZZLES = Object.keys(PUZZLE_NAMES) as Puzzle[]
const REPOSITORY = 'https://github.com/fugleramme/fugle'
const SPONSOR = 'https://github.com/sponsors/arnegiacomo'

export async function start(root: HTMLElement): Promise<void> {
  const loaded = await load().catch(() => null)
  if (!loaded) {
    root.textContent = 'The game could not be loaded. Reload the page to try again.'
    return
  }
  mount(root, ...loaded)
}

function mount(root: HTMLElement, data: Data, language: Language): void {
  const today = puzzleNumber(new Date(), data.puzzles.epoch)

  const languageName = (code: string): string => new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
  const flag = (code: string): string => data.languages[code] ?? ''
  const puzzleLabel = (p: Puzzle): (Node | string)[] => [el('span', 'menu-emoji', PUZZLE_EMOJI[p]), PUZZLE_NAMES[p]]
  const puzzleMenu = menu(
    'Region',
    PUZZLES.map((p) => ({ value: p, label: puzzleLabel(p) })),
    (picked) => switchPuzzle(picked as Puzzle),
  )
  const languageMenu = menu(
    'Bird names',
    Object.keys(data.languages).map((code) => ({ value: code, label: [el('span', 'menu-emoji', flag(code)), languageName(code)] })),
    (code) => switchLanguage(code),
  )
  const help = iconButton()
  help.textContent = '❓'
  help.setAttribute('aria-label', 'How to play')
  const puzzleLine = el('p', 'puzzle-line')
  const top = el('div', 'top')
  top.style.setProperty('--paper', data.puzzles.paper)
  // The guesses in short, for where the list covers the rows: beside the picture on a phone, beside the list
  // with a mouse in a wide window. The rows say the same in full, to a screen reader too.
  const clues = [el('div', 'clues'), el('div', 'clues')] as const
  const [pictureClues, listClues] = clues
  for (const c of clues) c.setAttribute('aria-hidden', 'true')
  const left = el('p', 'left')
  left.setAttribute('aria-live', 'polite')
  const input = document.createElement('input')
  Object.assign(input, { type: 'text', placeholder: 'Type a bird name', autocomplete: 'off', spellcheck: false })
  input.setAttribute('role', 'combobox')
  input.setAttribute('aria-label', 'Bird name')
  input.setAttribute('aria-controls', 'suggestions')
  input.setAttribute('aria-autocomplete', 'list')
  const list = el('ul', 'suggestions-scroll')
  list.id = 'suggestions'
  list.setAttribute('role', 'listbox')
  list.tabIndex = -1 // Chrome makes a scrolling list a Tab stop, where the keyboard would be stranded
  const suggestions = el('div', 'suggestions', list)
  // Keep focus in the box, so the on-screen keyboard stays up between guesses. On mousedown, which a tap sends
  // too: older Safari on iOS does not take this from pointerdown.
  suggestions.addEventListener('mousedown', (e) => e.preventDefault())
  const searchBox = el('div', 'search', input, suggestions, listClues)
  const rows = el('div', '')
  const gamePage = el('main', '', top, left, searchBox, rows)
  const dialog = helpDialog()
  help.addEventListener('click', () => dialog.showModal())
  const credits = creditsDialog()
  const creditsButton = el('button', 'link', 'Credits')
  creditsButton.addEventListener('click', () => credits.showModal())
  root.replaceChildren(
    el(
      'header',
      'header',
      el('div', 'heading', el('h1', 'title', 'Fugle'), puzzleLine),
      el('div', 'tools', puzzleMenu.button, puzzleMenu.list, languageMenu.button, languageMenu.list, help),
    ),
    gamePage,
    el(
      'footer',
      'footer',
      el(
        'p',
        '',
        'Based on ',
        link(FRAME, 'fugleramme'),
        ' - the frame that listens for birds and shows them as 1800s illustrations.',
      ),
      el(
        'nav',
        'links',
        creditsButton,
        newTab(`${REPOSITORY}/releases`, `v${version}`),
        newTab(REPOSITORY, 'Source'),
        newTab(`${REPOSITORY}/issues/new/choose`, 'Report a bug'),
        newTab(SPONSOR, 'Sponsor'),
      ),
    ),
    dialog,
    credits,
  )

  const saved = loadSaved(today)
  const puzzle = saved.puzzle ?? defaultPuzzle(Intl.DateTimeFormat().resolvedOptions().timeZone)
  let state: State = { saved, puzzle, query: '', active: 0, language }
  let shown = '' // which puzzle and phase `top` holds, so the picture survives re-renders
  let frame: HTMLElement | null = null

  const gameFor = (saved: Saved, puzzle: Puzzle): GameState => {
    const answer = dayOf(data.puzzles, puzzle, today).bird
    const guesses = (saved.guesses[puzzle] ?? []).filter((id) => data.byId.has(id))
    return guesses.reduce(guess, newGame(puzzle, today, answer))
  }
  const gameOf = (s: State): GameState => gameFor(s.saved, s.puzzle)
  const outcome = (g: GameState): string =>
    !isFinished(g) ? '' : isWon(g) ? `🐦 ${g.guesses.length}/${MAX_GUESSES}` : `🪶 X/${MAX_GUESSES}`
  const others = (s: State, pick: (p: Puzzle) => void): HTMLElement =>
    otherPuzzles(unfinished(PUZZLES.map((p) => gameFor(s.saved, p))), allDone(today), puzzleLabel, pick)
  const result = (game: GameState): Result[] => {
    const answer = data.byId.get(game.answer)
    return answer ? [{ puzzle: game.puzzle, guesses: game.guesses.flatMap((id) => data.byId.get(id) ?? []), answer }] : []
  }
  const shares = (s: State, game: GameState): Shares => {
    const done = PUZZLES.map((p) => gameFor(s.saved, p)).filter(isFinished).flatMap(result)
    const [own] = result(game)
    return {
      one: own ? shareText(own.puzzle, today, own.guesses, own.answer) : '',
      all: shareAllText(today, done),
      count: done.length,
    }
  }
  const results = (s: State): Bird[] =>
    isFinished(gameOf(s)) ? [] : search(data.birds, s.query, s.puzzle, gameOf(s).guesses, s.language.names, s.language.code)

  const set = (next: State): void => {
    if (next.saved !== state.saved) storeSaved(next.saved)
    state = next
    render()
  }

  const choose = (bird: Bird): void => {
    const game = guess(gameOf(state), bird.id)
    set({ ...state, saved: withGame(state.saved, game), query: '', active: 0 })
    if (isFinished(game)) showResult(game)
  }

  /** The dialog that meets the last guess: a cheer and confetti for a win, a consolation otherwise. */
  function showResult(game: GameState): void {
    const answer = data.byId.get(game.answer)
    if (!answer) return
    const pick = (p: Puzzle): void => {
      popup.close()
      switchPuzzle(p)
    }
    const won = isWon(game)
    const popup = resultDialog(
      won,
      won ? cheer(game.guesses.length, today) : missed(today),
      state.language.names[answer.id] ?? answer.en,
      game.guesses.length,
      shares(state, game),
      others(state, pick),
    )
    // Focus goes to the end screen's Share button, the next thing to do there, without scrolling the page to it.
    popup.addEventListener('close', () => {
      popup.remove()
      top.querySelector<HTMLElement>('.share')?.focus({ preventScroll: true })
    })
    root.append(popup)
    popup.showModal()
    if (won) void confetti(popup)
  }

  function render(): void {
    const game = gameOf(state)
    const finished = isFinished(game)
    const day = dayOf(data.puzzles, state.puzzle, today)
    const plate = data.puzzles.plates[day.plate]
    const answer = data.byId.get(game.answer)
    if (!plate || !answer) throw new Error(`Missing plate or bird for ${state.puzzle} #${today}`)
    const src = `/plates/${day.plate}`
    const guessed = game.guesses.flatMap((id) => data.byId.get(id) ?? [])

    setCurrent(puzzleMenu, state.puzzle, PUZZLE_EMOJI[state.puzzle], `Region: ${PUZZLE_NAMES[state.puzzle]}`)
    // Beside each region, how today's puzzle there ended, as the share text writes it.
    setNotes(puzzleMenu, Object.fromEntries(PUZZLES.map((p) => [p, outcome(gameFor(state.saved, p))])))
    setCurrent(languageMenu, state.language.code, flag(state.language.code), `Bird names: ${languageName(state.language.code)}`)
    puzzleLine.textContent = `${PUZZLE_NAMES[state.puzzle]} #${today}`
    const names = state.language.names
    const key = `${state.puzzle}:${finished}:${state.language.code}`
    if (key !== shown) {
      shown = key
      frame = finished ? null : picture(plate, src, data.puzzles.tile)
      top.replaceChildren(
        ...(frame
          ? [el('div', 'stage', frame), pictureClues]
          : [
              endScreen(
                answer,
                names[answer.id] ?? answer.en,
                state.language.code,
                plate,
                src,
                data.puzzles.tile,
                shares(state, game),
                stats(state.saved),
                others(state, switchPuzzle),
                guessRows(guessed, answer, state.puzzle, names),
              ),
            ]),
      )
    }
    if (frame) reveal(frame, game.guesses.length + 1)
    for (const c of clues) c.replaceChildren(clueRows(guessed, answer, state.puzzle))

    const remaining = MAX_GUESSES - game.guesses.length
    const leftText = remaining === 1 ? '1 guess left' : `${remaining} guesses left`
    // A live region: rewritten, it would be read out again on every key press.
    if (left.textContent !== leftText) left.textContent = leftText
    left.hidden = finished
    searchBox.hidden = finished

    if (input.value !== state.query) input.value = state.query
    const found = results(state)
    list.replaceChildren(...found.map((b, i) => option(b, i, i === state.active)))
    const opening = suggestions.hidden && found.length > 0
    suggestions.hidden = found.length === 0
    expand()
    if (opening) place()
    const active = list.children[state.active]
    if (active instanceof HTMLElement) keepInView(active)
    if (found.length > 0) input.setAttribute('aria-activedescendant', `option-${state.active}`)
    else input.removeAttribute('aria-activedescendant')

    rows.replaceChildren(...(finished ? [] : [guessRows(guessed, answer, state.puzzle, names)]))
  }

  // Expanded as the stylesheet shows the list: while it has suggestions and the box is marked focused.
  function expand(): void {
    input.setAttribute('aria-expanded', String(!suggestions.hidden && searchBox.classList.contains('focused')))
  }

  // Scrolls the list only as far as it takes to bring `item` clear of the fade at its ends, 32px as in the stylesheet.
  function keepInView(item: HTMLElement): void {
    const top = item.offsetTop - 32
    const bottom = item.offsetTop + item.offsetHeight + 32 - list.clientHeight
    list.scrollTop = Math.min(Math.max(list.scrollTop, bottom), top)
  }

  function option(bird: Bird, index: number, active: boolean): HTMLElement {
    const name = el('span', '', state.language.names[bird.id] ?? bird.en)
    name.dir = 'auto'
    // The bird's own facts beside its name, so the feedback so far can be held against it before guessing.
    const emoji = [
      bird.groupEmoji,
      bird.habitatEmoji,
      bird.foodEmoji,
      ...(state.puzzle === 'worldwide' ? [continentsEmoji(bird.continents)] : []),
    ]
    const facts = el('span', 'option-facts', el('span', 'option-emoji', emoji.join(' ')), weightText(bird.mass))
    facts.setAttribute('role', 'img')
    const continents = state.puzzle === 'worldwide' ? [continentsText(bird.continents)] : []
    facts.setAttribute('aria-label', [weightText(bird.mass), bird.group, bird.habitat, bird.food, ...continents].join(', '))
    const item = el(
      'li',
      active ? 'option active' : 'option',
      el('span', 'option-name', name, el('i', 'sci', bird.sci)),
      facts,
    )
    item.id = `option-${index}`
    item.setAttribute('role', 'option')
    item.setAttribute('aria-selected', String(active))
    item.addEventListener('click', () => {
      choose(bird)
      input.focus()
    })
    return item
  }

  function switchPuzzle(picked: Puzzle): void {
    set({ ...state, saved: { ...state.saved, puzzle: picked }, puzzle: picked, query: '', active: 0 })
  }
  function switchLanguage(code: string): void {
    loadLanguage(code)
      .then((picked) => set({ ...state, saved: { ...state.saved, language: code }, language: picked }))
      .catch(() => undefined) // the menu keeps the language still shown
  }
  input.addEventListener('input', () => set({ ...state, query: input.value, active: 0 }))
  // The list opens under the box, so the picture stays in view while a bird is picked. On a phone the keyboard
  // takes half the screen: there the page marks itself as searching, which shrinks the picture and stands the
  // guesses in short beside it, and `place` brings picture, box and list into what is left.
  const touch = matchMedia('(pointer: coarse)')
  function place(): void {
    if (!searchBox.classList.contains('focused')) return
    const view = window.visualViewport
    if (touch.matches) scrollTo({ top: scrollY + top.getBoundingClientRect().top - (view?.offsetTop ?? 0) - 8 })
    // The room under the box, down to the keyboard or the window's edge.
    const height = view?.height ?? innerHeight
    const room = height - (input.getBoundingClientRect().bottom - (view?.offsetTop ?? 0)) - 12
    list.style.maxHeight = `${Math.max(room, 132)}px`
    if (touch.matches) return
    suggestions.scrollIntoView({ block: 'nearest' })
    // Beside the list and, in a low window, taller than it. Nothing to scroll to while it is not shown.
    listClues.scrollIntoView({ block: 'nearest' })
  }
  // A phone can lower its keyboard and leave focus in the box, as the iPhone's hide key does. The box gives focus
  // up then, so the page returns as it does after a tap outside. The keyboard is up while the visual viewport is
  // well short of the window. Zoomed in, browsers differ on what the window's height is, so nothing is read then.
  let keyboardUp = false
  window.visualViewport?.addEventListener('resize', () => {
    const view = window.visualViewport
    const up = view?.scale === 1 ? innerHeight - view.height > 100 : keyboardUp
    const lowered = keyboardUp && !up
    keyboardUp = up
    if (lowered) input.blur()
    else place()
  })
  input.addEventListener('focus', () => {
    searchBox.classList.add('focused')
    gamePage.classList.add('searching')
    expand()
    // Once more when the keyboard has finished rising, for browsers that do not report it as a resize.
    place()
    setTimeout(place, 400)
  })
  // The list outlives the blur for a moment: where a tap on a bird takes focus from the box first, the tap
  // would otherwise land on a list that is already gone.
  input.addEventListener('blur', () => {
    setTimeout(() => {
      if (document.activeElement === input) return
      searchBox.classList.remove('focused')
      gamePage.classList.remove('searching')
      expand()
    }, 250)
  })
  input.addEventListener('keydown', (e) => {
    const found = results(state)
    if (e.key === 'ArrowDown' && found.length > 0) {
      e.preventDefault()
      set({ ...state, active: Math.min(state.active + 1, found.length - 1) })
      return
    }
    if (e.key === 'ArrowUp' && found.length > 0) {
      e.preventDefault()
      set({ ...state, active: Math.max(state.active - 1, 0) })
      return
    }
    if (e.key === 'Escape') {
      set({ ...state, query: '', active: 0 })
      return
    }
    const chosen = found[state.active]
    // An input method's Enter confirms what it composed, not the suggestion. Safari marks it only by key code 229.
    if (e.key === 'Enter' && chosen && !e.isComposing && e.keyCode !== 229) choose(chosen)
  })

  // The countdown ticks on its own; at midnight a finished puzzle makes way for the next one, once no dialog
  // is open, so the result of a puzzle finished just after midnight stays until it is closed.
  setInterval(() => {
    const countdown = top.querySelector('.countdown')
    if (!countdown) return
    if (puzzleNumber(new Date(), data.puzzles.epoch) !== today && !root.querySelector('dialog[open]')) location.reload()
    countdown.textContent = countdownText(new Date())
  }, 1000)
  // Another tab played: start again from what it stored, rather than overwrite it with this tab's state.
  addEventListener('storage', (e) => {
    if (e.key === KEY) location.reload()
  })

  const stats = (s: Saved): Stats => ({ streak: streak(s.finished, today), solved: s.solved.length })

  render()
  if (!state.saved.helpSeen) {
    const welcome = welcomeDialog(
      PUZZLES.map((p) => ({ value: p, label: `${PUZZLE_EMOJI[p]} ${PUZZLE_NAMES[p]}` })),
      state.puzzle,
      Object.keys(data.languages).map((code) => ({ value: code, label: `${flag(code)} ${languageName(code)}` })),
      state.language.code,
      (region, code) => {
        welcome.remove()
        const picked = region as Puzzle
        const same = code === state.language.code
        const saved = { ...state.saved, helpSeen: true, puzzle: picked, ...(same ? { language: code } : {}) }
        set({ ...state, saved, puzzle: picked, query: '', active: 0 })
        if (!same) switchLanguage(code)
      },
    )
    root.append(welcome)
    welcome.showModal()
  }
}

async function load(): Promise<[Data, Language]> {
  const [birds, puzzles, languages] = await Promise.all([
    json<Bird[]>('/data/birds.json'),
    json<Puzzles>('/data/puzzles.json'),
    json<Languages>('/data/languages.json'),
  ])
  const picked = loadSaved(puzzleNumber(new Date(), puzzles.epoch)).language
  const code = picked !== null && Object.hasOwn(languages, picked) ? picked : pickLanguage(navigator.languages, Object.keys(languages))
  const data = { birds, byId: new Map(birds.map((b) => [b.id, b])), puzzles, languages }
  return [data, await loadLanguage(code)]
}

async function loadLanguage(code: string): Promise<Language> {
  return { code, names: await json<Record<string, string>>(`/data/names/${code}.json`) }
}

async function json<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return (await response.json()) as T
}
