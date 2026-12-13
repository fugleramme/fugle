import type { Puzzle } from '../game/types'

// Time zones of the United States and Canada, with the older names some browsers still report.
// The other America/* zones are Latin America.
const NORTH_AMERICA_PREFIXES = ['US/', 'Canada/', 'America/Indiana/', 'America/Kentucky/', 'America/North_Dakota/']
const NORTH_AMERICA = [
  // United States
  'America/New_York', 'America/Detroit', 'America/Chicago', 'America/Menominee', 'America/Denver',
  'America/Boise', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'America/Juneau',
  'America/Sitka', 'America/Metlakatla', 'America/Yakutat', 'America/Nome', 'America/Adak',
  'America/Indianapolis', 'America/Fort_Wayne', 'America/Knox_IN', 'America/Louisville',
  'America/Shiprock', 'America/Atka', 'Navajo', 'Pacific/Honolulu',
  // Canada
  'America/St_Johns', 'America/Halifax', 'America/Glace_Bay', 'America/Moncton', 'America/Goose_Bay',
  'America/Toronto', 'America/Montreal', 'America/Nipigon', 'America/Thunder_Bay', 'America/Iqaluit',
  'America/Pangnirtung', 'America/Atikokan', 'America/Blanc-Sablon', 'America/Winnipeg',
  'America/Rainy_River', 'America/Resolute', 'America/Rankin_Inlet', 'America/Regina',
  'America/Swift_Current', 'America/Edmonton', 'America/Cambridge_Bay', 'America/Yellowknife',
  'America/Inuvik', 'America/Creston', 'America/Dawson_Creek', 'America/Fort_Nelson',
  'America/Vancouver', 'America/Whitehorse', 'America/Dawson',
]
const OCEANIA_PREFIXES = ['Australia/', 'Pacific/']

/** The puzzle a new player starts on, from their time zone ("Europe/Oslo"). */
export function defaultPuzzle(zone: string): Puzzle {
  const starts = (prefixes: readonly string[]): boolean => prefixes.some((p) => zone.startsWith(p))
  if (zone.startsWith('Europe/')) return 'europe'
  if (NORTH_AMERICA.includes(zone) || starts(NORTH_AMERICA_PREFIXES)) return 'north-america'
  if (starts(OCEANIA_PREFIXES)) return 'oceania'
  return 'worldwide'
}
