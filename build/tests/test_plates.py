"""Checks public/data/puzzles.json and public/plates/, as `uv run fugle-build` last wrote them."""

import json

from PIL import Image

from build.frame import PUBLIC
from build.plates import PLATES, choose, padded_box
from build.schedule import PUZZLES


def test_every_day_has_a_plate_entry_and_a_file() -> None:
    puzzles = json.loads((PUBLIC / "data/puzzles.json").read_text())
    files = {path.name for path in PLATES.iterdir()}
    assert set(puzzles["days"]) == set(PUZZLES)
    for days in puzzles["days"].values():
        for day in days:
            assert day["plate"] in puzzles["plates"], day
            assert day["plate"] in files, day


def test_the_paper_tile_is_the_size_puzzles_names() -> None:
    puzzles = json.loads((PUBLIC / "data/puzzles.json").read_text())
    with Image.open(PUBLIC / "paper.png") as tile:
        assert tile.size == (puzzles["tile"], puzzles["tile"])


def test_appearances_step_through_the_plates_largest_first() -> None:
    plates = {"a": ["a-big.webp", "a-small.webp"], "b": ["b.webp"]}
    assert choose(["a", "b", "a", "a"], plates) == [
        ("a", "a-big.webp"),
        ("b", "b.webp"),
        ("a", "a-small.webp"),
        ("a", "a-big.webp"),
    ]


def test_padding_keeps_the_box_on_the_same_pixels() -> None:
    # A 100 x 200 plate with 10 px added on every side: pixel (20, 50) moves to (30, 60) of 120 x 220.
    assert padded_box([0.2, 0.25, 0.8, 0.75], (100, 200), 10) == [30 / 120, 60 / 220, 90 / 120, 160 / 220]
