/** Consecutive days with a finished puzzle, ending today or yesterday; 0 otherwise. */
export function streak(finishedNumbers: readonly number[], today: number): number {
  const finished = new Set(finishedNumbers)
  let day = finished.has(today) ? today : today - 1
  let count = 0
  while (finished.has(day)) {
    count++
    day--
  }
  return count
}
