// Records docs/hero.gif: one game of the Europe puzzle, at phone size, in a headless Google Chrome. Needs
// a running dev server (`npm run dev`) and ffmpeg on the path, which turns the frames into the GIF.
//
//   npm run hero -- [address] [output]    defaults: http://localhost:5173/ and docs/hero.gif
//
// The day is a written Europe day whose answer is one of WELL_KNOWN, the first of that list that has one; its
// two wrong guesses are two more of them.

import { rename } from 'node:fs/promises'
import puppeteer from 'puppeteer-core'

const ADDRESS = process.argv[2] ?? 'http://localhost:5173/'
const OUT = process.argv[3] ?? 'docs/hero.gif'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
// Birds most people know, by scientific name, in order of preference.
const WELL_KNOWN = [
  'Bubo bubo', // Eurasian Eagle-Owl, the bird of the icon
  'Alcedo atthis', // Common Kingfisher
  'Erithacus rubecula', // European Robin
  'Cyanistes caeruleus', // Eurasian Blue Tit
  'Hirundo rustica', // Barn Swallow
  'Anas platyrhynchos', // Mallard
  'Dendrocopos major', // Great Spotted Woodpecker
  'Turdus merula', // Eurasian Blackbird
  'Sturnus vulgaris', // Common Starling
]

const json = async (path) => (await fetch(new URL(path, ADDRESS))).json()
const [puzzles, birds] = await Promise.all([json('/data/puzzles.json'), json('/data/birds.json')])
const known = WELL_KNOWN.flatMap((sci) => birds.filter((b) => b.sci === sci && b.regions.includes('europe')))
const days = puzzles.days.europe
// The most preferred bird that has a written day, on its first day.
const number = known.map((b) => days.findIndex((day) => day.bird === b.id)).find((n) => n >= 0)
if (number === undefined) {
  console.error('No bird in WELL_KNOWN has a written Europe day')
  process.exit(1)
}
const answer = birds.find((b) => b.id === days[number].bird)
const guesses = [...known.filter((b) => b.id !== answer.id).slice(0, 2), answer]
const [year, month, date] = puzzles.epoch.split('-').map(Number)
const DAY = [year, month - 1, date + number] // year, month from 0, day; the Date constructor carries the overflow
console.log(`Europe #${number} (${new Date(...DAY).toDateString()}), ${answer.en}`)

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const browser = await puppeteer.launch({ executablePath: CHROME })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
await page.emulateTimezone('Europe/Oslo') // the Europe puzzle is the default there
await page.evaluateOnNewDocument((day) => {
  // Noon on `day`, then the clock runs on from there.
  const RealDate = Date
  const offset = new RealDate(day[0], day[1], day[2], 12).getTime() - RealDate.now()
  globalThis.Date = class extends RealDate {
    constructor(...args) {
      super(...(args.length === 0 ? [RealDate.now() + offset] : args))
    }
    static now() {
      return RealDate.now() + offset
    }
  }
  Object.defineProperty(navigator, 'languages', { get: () => ['en-US'] })
}, DAY)

await page.goto(ADDRESS, { waitUntil: 'networkidle0' })
await page.waitForSelector('.welcome-dialog[open]')
// Recorded beside OUT and moved into place once done, so a failed run leaves OUT as it was.
const recorder = await page.screencast({ path: `${OUT}.partial`, format: 'gif', fps: 15, loop: Infinity })

await pause(2500)
await page.click('.welcome-dialog .share')
await pause(1200)
for (const bird of guesses) {
  // The start of its name, a letter at a time, until the bird heads the suggestions.
  let index = -1
  for (const letter of bird.en) {
    await page.type('input', letter, { delay: 150 })
    index = await page.$$eval('.option .sci', (names, sci) => names.findIndex((n) => n.textContent === sci), bird.sci)
    if (index === 0) break
  }
  if (index < 0) throw new Error(`No suggestion for ${bird.en}`)
  await pause(700)
  for (let i = 0; i < index; i++) {
    await page.keyboard.press('ArrowDown')
    await pause(300)
  }
  await pause(400)
  await page.keyboard.press('Enter')
  await pause(2200)
}
await page.waitForSelector('.result-dialog[open]')
await pause(3500)
await page.click('.result-dialog .close')
await pause(1500)
// Down to the Share button, so the recording shows the bird's facts as well as its plate.
await page.evaluate(() => document.querySelector('.share').scrollIntoView({ behavior: 'smooth', block: 'center' }))
await pause(3000)
// The recorder writes a frame only when the page changes, so a still ending would be cut short. A last
// nudge makes it write the seconds before.
await page.evaluate(() => scrollBy(0, -1))
await pause(300)

await recorder.stop()
await browser.close()
await rename(`${OUT}.partial`, OUT)
console.log(`wrote ${OUT}`)
