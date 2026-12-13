import ofl from './fonts/OFL.txt?url'
import { modal } from './dialog'
import { el, link } from './dom'

export const FRAME = 'https://github.com/arnegiacomo/fugleramme'
export const CC_BY_SA = 'https://creativecommons.org/licenses/by-sa/4.0/'
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/'
// The source of the icons' plate, its `url` in the frame's manifest.
const OWL =
  'https://commons.wikimedia.org/wiki/File:Bird_illustration_from_Svenska_F%C3%A5glar_(Swedish_Birds)_by_the_von_Wright_brothers_from_rawpixel%27s_original_edition_of_the_publication_00021.jpg'

/** The credits dialog. Each plate's own credit is under its picture. */
export function creditsDialog(): HTMLDialogElement {
  return modal(
    '',
    'Credits',
    el(
      'ul',
      'credits',
      el(
        'li',
        '',
        'Plates from ',
        link(FRAME, 'fugleramme'),
        ' (',
        link(CC_BY_SA, 'CC BY-SA 4.0'),
        '): ',
        link(`${FRAME}/blob/main/assets/artwork/classic/ATTRIBUTION.md`, 'the artists, works and sources'),
      ),
      el('li', '', link('https://www.gbif.org/', 'GBIF'), ' occurrence data'),
      el(
        'li',
        '',
        'Traits adapted from ',
        link('https://doi.org/10.1111/ele.13898', 'AVONET'),
        ' (Tobias et al. 2022, ',
        link(CC_BY, 'CC BY 4.0'),
        ')',
      ),
      el(
        'li',
        '',
        'Some weights from ',
        link('https://doi.org/10.1038/s41597-025-05615-3', 'BIRDBASE'),
        ' (Şekercioğlu et al. 2025, ',
        link(CC_BY, 'CC BY 4.0'),
        ')',
      ),
      // The credits OpenFauna's ATTRIBUTION.md asks for.
      el(
        'li',
        '',
        link('https://github.com/tphakala/openfauna', 'OpenFauna'),
        ' bird names (',
        link(CC_BY_SA, 'CC BY-SA 4.0'),
        '), from the BirdNET project and the Cornell Lab of Ornithology, the ',
        link('https://www.worldbirdnames.org/', 'IOC World Bird List'),
        ' (Gill, Donsker & Rasmussen, Eds) and the BirdNET+ Taxonomy v0.5-Nov2026, ',
        link('https://birdnet.cornell.edu/taxonomy', 'https://birdnet.cornell.edu/taxonomy'),
        ', ',
        link(CC_BY_SA, 'CC BY-SA 4.0'),
      ),
      el(
        'li',
        '',
        'The icon and link preview show the ',
        link(OWL, 'von Wright Eurasian Eagle-Owl'),
        ' from Svenska Fåglar (',
        link(CC_BY_SA, 'CC BY-SA 4.0'),
        ')',
      ),
      el('li', '', 'Title set in Cormorant Garamond (', link(ofl, 'SIL Open Font License'), ')'),
      el(
        'li',
        '',
        'Confetti from canvas-confetti (',
        link('https://github.com/catdad/canvas-confetti/blob/master/LICENSE', 'ISC'),
        ')',
      ),
    ),
  )
}
