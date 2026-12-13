import json
from collections.abc import Mapping, Sequence
from pathlib import Path

import pytest

from build import schedule
from build.schedule import AHEAD, EPOCH, GAP, PUZZLES, SCHEDULE, extend, round_left


def _pools() -> dict[str, list[str]]:
    """Overlapping regional pools, so the puzzles clash, and worldwide as their union."""
    names = [f"bird-{n}" for n in range(140)]
    regional = {"europe": names[:60], "north-america": names[40:100], "oceania": names[90:140]}
    return {**regional, "worldwide": sorted(set(names[:140]))}


def _today(lines: int) -> int:
    """The puzzle number on which a file is kept `lines` long."""
    return lines - AHEAD - 1


def _assert_valid(lines: Mapping[str, Sequence[str]]) -> None:
    for day in range(min(len(birds) for birds in lines.values())):
        answers = [birds[day] for birds in lines.values()]
        assert len(set(answers)) == len(answers), f"day {day}: {answers}"
    for puzzle, birds in lines.items():
        for day, bird in enumerate(birds):
            assert bird not in birds[max(0, day - GAP) : day], f"{puzzle} day {day}: {bird}"


def test_every_file_reaches_ahead_of_today() -> None:
    lines = extend({}, _pools(), 10)
    assert all(len(birds) == 10 + AHEAD + 1 for birds in lines.values())


def test_a_rebuild_on_the_same_day_appends_nothing() -> None:
    once = extend({}, _pools(), 10)
    assert extend(once, _pools(), 10) == once


def test_appending_week_by_week_matches_appending_at_once() -> None:
    lines: dict[str, list[str]] = {}
    for today in range(0, 300, 7):
        lines = extend(lines, _pools(), today)
    assert lines == extend({}, _pools(), 294)


def test_a_round_uses_every_bird_once() -> None:
    pool = _pools()["europe"]
    birds = extend({}, _pools(), 200)["europe"]
    assert sorted(birds[: len(pool)]) == sorted(pool)
    assert round_left(birds[: len(pool)], pool) == set(pool)


def test_a_new_bird_can_be_the_next_answer() -> None:
    pool = [f"bird-{n}" for n in range(40)]
    written = extend({}, {"europe": pool}, _today(39))["europe"]
    last = round_left(written, pool)
    assert len(last) == 1
    lines = extend({"europe": written}, {"europe": [*pool, "bird-new"]}, _today(41))["europe"]
    assert set(lines[39:]) == {*last, "bird-new"}


def test_written_lines_survive_a_pool_change() -> None:
    written = extend({}, _pools(), 100)
    changed = {puzzle: [*pool[5:], "bird-new"] for puzzle, pool in _pools().items()}
    lines = extend(written, changed, 200)
    for puzzle in changed:
        assert lines[puzzle][: len(written[puzzle])] == written[puzzle]
    _assert_valid(lines)


def test_no_day_repeats_a_bird_and_no_bird_comes_back_within_the_gap() -> None:
    _assert_valid(extend({}, _pools(), 700))


def test_the_committed_schedule_is_valid() -> None:
    _assert_valid({puzzle: (SCHEDULE / f"{puzzle}.txt").read_text().split() for puzzle in PUZZLES})


def test_a_bird_renamed_in_the_frame_keeps_its_written_line(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """The frame renames a plate and maps the old name to the new: the file keeps the old id, the build the new."""
    frame = tmp_path / "frame"
    (frame / "assets").mkdir(parents=True)
    (frame / "hooks").mkdir()
    (frame / "assets/birdnet_aliases.json").write_text(json.dumps({"Avis vetus": "Avis nova"}))
    keys = ["avis-nova", *(f"bird-{n}" for n in range(40))]
    countries = {
        code: {"name": code, "records": {key.replace("-", " "): 1 for key in keys}} for code in ("NO", "US", "AU")
    }
    (frame / "hooks/species_by_country.json").write_text(json.dumps({"countries": countries}))
    monkeypatch.setattr(schedule, "SCHEDULE", tmp_path / "schedule")
    (tmp_path / "schedule").mkdir()
    (tmp_path / "schedule/europe.txt").write_text("avis-vetus\n")

    lines = schedule.lines(frame, [{"id": key} for key in keys], EPOCH)
    schedule.write(lines)

    assert lines["europe"][0] == "avis-nova"
    assert (tmp_path / "schedule/europe.txt").read_text().split()[0] == "avis-vetus"
