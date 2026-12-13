"""schedule/<puzzle>.txt: the answer for each puzzle number, one bird id per line.

The files only ever grow, and only as far as AHEAD days past today. A line keeps the id it was
written with; the build reads it under the bird's current name, through the frame's alias map,
since the frame renames a plate when its species gets a new scientific name. Each puzzle goes through
its pool in rounds: a round uses every bird in the pool once, in an order picked as the days
are written. Where the current round stands is read from the file itself, so a bird new to the
pool can be the answer on the next day written.
"""

import random
from collections.abc import Collection, Iterable, Mapping, Sequence
from datetime import date
from pathlib import Path

from build.frame import ROOT, aliases, countries, key_of, records
from build.species import REGIONS, Bird

SCHEDULE = ROOT / "schedule"
PUZZLES = (*REGIONS, "worldwide")
# Puzzle 0, the first line of every file, as the player's local calendar date. It is the day before the
# launch, so the launch day is puzzle 1.
EPOCH = date(2026, 12, 13)
AHEAD = 60  # days written past today
POOL = 200  # most-recorded birds per region
GAP = 30  # days before a bird may come back


def pools(frame: Path, birds: Sequence[Bird]) -> dict[str, list[str]]:
    """Puzzle -> its answer pool: each region's most-recorded birds that have a plate."""
    continent_of = countries()
    totals: dict[str, dict[str, int]] = {region: {} for region in REGIONS}
    for code, counts in records(frame).items():
        region = continent_of.get(code)
        if region not in totals:
            continue
        for key, count in counts.items():
            totals[region][key] = totals[region].get(key, 0) + count
    plated = {bird["id"] for bird in birds}
    regional = {
        region: sorted(key for key in sorted(counts, key=lambda k: (-counts[k], k))[:POOL] if key in plated)
        for region, counts in totals.items()
    }
    return {**regional, "worldwide": sorted(set().union(*regional.values()))}


def _after(left: frozenset[str], bird: str, pool: Collection[str]) -> frozenset[str]:
    """What the round has `left` once `bird` is used. A round that is used up starts again from the whole pool."""
    return left - {bird} or frozenset(pool)


def round_left(lines: Iterable[str], pool: Collection[str]) -> frozenset[str]:
    """The birds of `pool` that the current round of `lines` has not used yet."""
    left = frozenset(pool)
    for bird in lines:
        left = _after(left, bird, pool)
    return left


def extend(
    written: Mapping[str, Sequence[str]], pools: Mapping[str, Collection[str]], today: int
) -> dict[str, list[str]]:
    """Each puzzle's lines, appended until they reach AHEAD days past puzzle number `today`. Written lines are kept.

    Day by day, puzzles in order, a new line is a bird the round has left that is not on that day
    in another puzzle and not in the last GAP days, picked at random, seeded by the puzzle and the
    day. When none of the round's birds can go, any bird in the pool that can go will do.
    """
    for puzzle, pool in pools.items():
        if len(pool) <= GAP + len(pools):
            raise SystemExit(f"The {puzzle} pool has {len(pool)} birds, too few to keep {GAP} days apart")
    lines = {puzzle: list(written.get(puzzle, ())) for puzzle in pools}
    left = {puzzle: round_left(lines[puzzle], pool) for puzzle, pool in pools.items()}
    for day in range(min(len(birds) for birds in lines.values()), today + AHEAD + 1):
        for puzzle, pool in pools.items():
            if day < len(lines[puzzle]):
                continue
            blocked = {lines[other][day] for other in pools if other != puzzle and day < len(lines[other])}
            blocked |= set(lines[puzzle][-GAP:])
            choices = sorted(left[puzzle] - blocked) or sorted(set(pool) - blocked)
            bird = random.Random(f"{puzzle}:{day}").choice(choices)
            lines[puzzle].append(bird)
            left[puzzle] = _after(left[puzzle], bird, pool)
    return lines


def _read(puzzle: str) -> list[str]:
    path = SCHEDULE / f"{puzzle}.txt"
    return path.read_text().split() if path.exists() else []


def lines(frame: Path, birds: Sequence[Bird], today: date) -> dict[str, list[str]]:
    """Each puzzle's answers on `today`, under the birds' current ids: as written, then appended."""
    plated = {bird["id"] for bird in birds}
    current = aliases(frame)
    written = {puzzle: [key_of(bird, current) for bird in _read(puzzle)] for puzzle in PUZZLES}
    for puzzle, birds_written in written.items():
        for number, bird in enumerate(birds_written):
            if bird not in plated:
                raise SystemExit(f"schedule/{puzzle}.txt puzzle {number}: {bird} no longer has a plate in the frame")
    answer_pools = pools(frame, birds)
    print("pools:", ", ".join(f"{puzzle} {len(pool)}" for puzzle, pool in answer_pools.items()))
    return extend(written, answer_pools, (today - EPOCH).days)


def write(lines: Mapping[str, Sequence[str]]) -> None:
    """Appends the new days of `lines`, so the written ones stay as they were written."""
    SCHEDULE.mkdir(exist_ok=True)
    for puzzle, birds in lines.items():
        appended = birds[len(_read(puzzle)) :]
        with (SCHEDULE / f"{puzzle}.txt").open("a") as file:
            file.writelines(f"{bird}\n" for bird in appended)
        print(f"schedule/{puzzle}.txt: {len(appended)} days appended, through puzzle {len(birds) - 1}")
