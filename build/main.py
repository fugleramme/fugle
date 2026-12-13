"""uv run fugle-build --frame ../fugleramme"""

import argparse
from datetime import date
from pathlib import Path

from build import names, plates, schedule, species


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the game's data from the fugleramme repository.")
    parser.add_argument("--frame", type=Path, required=True, help="the fugleramme repository")
    frame = parser.parse_args().frame.resolve()
    named = names.names(frame)
    flagged = names.flags(named)
    birds = species.birds(species.sources(frame), named["en"], named["en-GB"])
    lines = schedule.lines(frame, birds, date.today())
    prepared = plates.prepare(frame, lines)
    # Written only once everything above has passed, and the schedule last, so a failed build leaves it as it was.
    species.write(birds)
    names.write(species.override_english(named), flagged)
    plates.write(frame, prepared)
    schedule.write(lines)
