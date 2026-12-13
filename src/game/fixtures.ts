// Test data in the shape of public/data/birds.json and puzzles.json.
import type { Bird, Puzzles } from './types'

const blackbird: Bird = {
  id: 'turdus-merula',
  sci: 'Turdus merula',
  en: 'Common Blackbird',
  alt: ['Eurasian Blackbird'],
  mass: 100,
  order: 'Passeriformes',
  family: 'Turdidae',
  group: 'Thrushes',
  groupEmoji: '🐦',
  habitat: 'Forest',
  habitatEmoji: '🌲',
  food: 'Invertebrates',
  foodEmoji: '🐛',
  continents: ['europe', 'asia', 'africa', 'oceania'],
  regions: ['europe', 'oceania'],
}

const americanRobin: Bird = {
  id: 'turdus-migratorius',
  sci: 'Turdus migratorius',
  en: 'American Robin',
  alt: [],
  mass: 77,
  order: 'Passeriformes',
  family: 'Turdidae',
  group: 'Thrushes',
  groupEmoji: '🐦',
  habitat: 'Forest',
  habitatEmoji: '🌲',
  food: 'Invertebrates',
  foodEmoji: '🐛',
  continents: ['north-america'],
  regions: ['north-america'],
}

const robin: Bird = {
  id: 'erithacus-rubecula',
  sci: 'Erithacus rubecula',
  en: 'European Robin',
  alt: ['Robin'],
  mass: 18,
  order: 'Passeriformes',
  family: 'Muscicapidae',
  group: 'Old World flycatchers',
  groupEmoji: '🐦',
  habitat: 'Forest',
  habitatEmoji: '🌲',
  food: 'Invertebrates',
  foodEmoji: '🐛',
  continents: ['europe', 'asia', 'africa'],
  regions: ['europe'],
}

const chaffinch: Bird = {
  id: 'fringilla-coelebs',
  sci: 'Fringilla coelebs',
  en: 'Common Chaffinch',
  alt: [],
  mass: 24,
  order: 'Passeriformes',
  family: 'Fringillidae',
  group: 'Finches',
  groupEmoji: '🐦',
  habitat: 'Forest',
  habitatEmoji: '🌲',
  food: 'Seeds',
  foodEmoji: '🌰',
  continents: ['europe', 'asia', 'africa', 'oceania'],
  regions: ['europe', 'oceania'],
}

const sparrow: Bird = {
  id: 'passer-domesticus',
  sci: 'Passer domesticus',
  en: 'House Sparrow',
  alt: [],
  mass: 30,
  order: 'Passeriformes',
  family: 'Passeridae',
  group: 'Old World sparrows',
  groupEmoji: '🐦',
  habitat: 'Human modified',
  habitatEmoji: '🏘️',
  food: 'Seeds',
  foodEmoji: '🌰',
  continents: ['europe', 'africa', 'asia', 'north-america', 'latin-america', 'oceania'],
  regions: ['europe', 'north-america', 'oceania'],
}

const swan: Bird = {
  id: 'cygnus-olor',
  sci: 'Cygnus olor',
  en: 'Mute Swan',
  alt: [],
  mass: 10600,
  order: 'Anseriformes',
  family: 'Anatidae',
  group: 'Ducks, geese and swans',
  groupEmoji: '🦆',
  habitat: 'Wetland',
  habitatEmoji: '🐸',
  food: 'Plants',
  foodEmoji: '🌱',
  continents: ['europe', 'asia', 'north-america', 'oceania'],
  regions: ['europe', 'north-america', 'oceania'],
}

const brownTeal: Bird = {
  id: 'anas-chlorotis',
  sci: 'Anas chlorotis',
  en: 'Brown Teal',
  alt: ['Pāteke'],
  mass: 600,
  order: 'Anseriformes',
  family: 'Anatidae',
  group: 'Ducks, geese and swans',
  groupEmoji: '🦆',
  habitat: 'Wetland',
  habitatEmoji: '🐸',
  food: 'Invertebrates',
  foodEmoji: '🐛',
  continents: ['oceania'],
  regions: ['oceania'],
}

const eagle: Bird = {
  id: 'haliaeetus-leucocephalus',
  sci: 'Haliaeetus leucocephalus',
  en: 'Bald Eagle',
  alt: [],
  mass: 4700,
  order: 'Accipitriformes',
  family: 'Accipitridae',
  group: 'Hawks and eagles',
  groupEmoji: '🦅',
  habitat: 'Wetland',
  habitatEmoji: '🐸',
  food: 'Fish',
  foodEmoji: '🐟',
  continents: ['north-america'],
  regions: ['north-america'],
}

// What the four owls share.
const owlTraits: Pick<Bird, 'alt' | 'order' | 'family' | 'group' | 'groupEmoji' | 'food' | 'foodEmoji'> = {
  alt: [],
  order: 'Strigiformes',
  family: 'Strigidae',
  group: 'Owls',
  groupEmoji: '🦉',
  food: 'Birds, mammals and reptiles',
  foodEmoji: '🐭',
}

const tawnyOwl: Bird = {
  ...owlTraits,
  id: 'strix-aluco',
  sci: 'Strix aluco',
  en: 'Tawny Owl',
  mass: 472.5,
  habitat: 'Forest',
  habitatEmoji: '🌲',
  continents: ['europe'],
  regions: ['europe'],
}

const pygmyOwl: Bird = {
  ...owlTraits,
  id: 'glaucidium-passerinum',
  sci: 'Glaucidium passerinum',
  en: 'Eurasian Pygmy-Owl',
  mass: 57.9,
  habitat: 'Forest',
  habitatEmoji: '🌲',
  continents: ['europe'],
  regions: ['europe'],
}

const hawkOwl: Bird = {
  ...owlTraits,
  id: 'surnia-ulula',
  sci: 'Surnia ulula',
  en: 'Northern Hawk Owl',
  mass: 319.9,
  habitat: 'Grassland',
  habitatEmoji: '🌾',
  continents: ['europe', 'north-america'],
  regions: ['europe', 'north-america'],
}

const longEaredOwl: Bird = {
  ...owlTraits,
  id: 'asio-otus',
  sci: 'Asio otus',
  en: 'Long-eared Owl',
  mass: 296.6,
  habitat: 'Forest',
  habitatEmoji: '🌲',
  continents: ['europe', 'asia', 'north-america'],
  regions: ['europe', 'north-america'],
}

export const birds = {
  blackbird,
  americanRobin,
  robin,
  chaffinch,
  sparrow,
  swan,
  brownTeal,
  eagle,
  tawnyOwl,
  pygmyOwl,
  hawkOwl,
  longEaredOwl,
}

export const birdList: Bird[] = Object.values(birds)

export const puzzles: Puzzles = {
  days: {
    europe: [
      { bird: 'turdus-merula', plate: 'a1.webp' },
      { bird: 'erithacus-rubecula', plate: 'b2.webp' },
      { bird: 'fringilla-coelebs', plate: 'c3.webp' },
    ],
    'north-america': [{ bird: 'turdus-migratorius', plate: 'd4.webp' }],
    oceania: [{ bird: 'anas-chlorotis', plate: 'e5.webp' }],
    worldwide: [{ bird: 'cygnus-olor', plate: 'f6.webp' }],
  },
  plates: {},
  paper: '#f2ede2',
  tile: 512,
  epoch: '2026-12-13',
}
