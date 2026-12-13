"""public/plates/ and public/data/puzzles.json: the plate each scheduled day shows."""

import csv
import functools
import hashlib
import importlib
import itertools
import json
import shutil
import sys
import time
from collections import Counter
from collections.abc import Iterable, Mapping, Sequence
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from types import ModuleType
from typing import NamedTuple, TypedDict

from PIL import Image

from build import fetch
from build.frame import DATA, PUBLIC, STYLE, plate_files, species_of
from build.schedule import EPOCH

PLATES = PUBLIC / "plates"
CACHE = fetch.CACHE / "plates"
PAPER = Path("src/fugleramme/render/paper.py")
# How `process_sprite` is called. Textured from `AT`, the plate's pixel (x, y) carries pixel
# (x, y) mod `TILE` of public/paper.png, so the game can lay the tile on as one sheet.
AT = (0, 0)
TEXTURED = True


class Day(TypedDict):
    bird: str
    plate: str


class Plate(TypedDict):
    w: int
    h: int
    box: list[float]
    credit: str
    url: str


def ranked(frame: Path) -> dict[str, list[str]]:
    """Species key -> its plate files, the largest bird box in pixels first."""
    geometry = json.loads((frame / STYLE / "geometry.json").read_text())

    def box_side(name: str) -> float:
        (x0, y0, x1, y1), (w, h) = geometry[f"birds/{name}"]["box"], geometry[f"birds/{name}"]["cut"]
        return max((x1 - x0) * w, (y1 - y0) * h)

    by_species: dict[str, list[str]] = {}
    for name in plate_files(frame):
        by_species.setdefault(species_of(name), []).append(name)
    return {key: sorted(names, key=lambda name: (-box_side(name), name)) for key, names in by_species.items()}


def choose(lines: Sequence[str], plates: Mapping[str, Sequence[str]]) -> list[tuple[str, str]]:
    """(bird, plate file) per line: a bird's nth appearance takes its nth largest plate, wrapping."""
    shown: Counter[str] = Counter()
    chosen: list[tuple[str, str]] = []
    for bird in lines:
        chosen.append((bird, plates[bird][shown[bird] % len(plates[bird])]))
        shown[bird] += 1
    return chosen


@functools.cache
def _paper(frame: Path) -> ModuleType:
    """The frame's own `fugleramme.render.paper`, imported from its checkout, which stays untouched."""
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(frame / "src"))
    return importlib.import_module("fugleramme.render.paper")


def _cached(source: Path, code: bytes) -> Path:
    """Where the processed `source` is kept: keyed on the plate's bytes and `code`, the frame's `paper.py` and this
    file, which calls it and encodes the result."""
    return CACHE / f"{hashlib.sha256(code + source.read_bytes()).hexdigest()}.webp"


def _process(source: Path, frame: Path, cached: Path) -> None:
    """Write `source` to `cached` as the frame draws it on its paper: the halo levelled to
    `TARGET_PAPER` and textured, and the edge feathered into a `PAD` px margin. Runs in a worker
    process, a plate taking seconds."""
    paper = _paper(frame)
    with Image.open(source) as image:
        sprite = paper.process_sprite(image.convert("RGBA"), AT, paper.TARGET_PAPER, textured=TEXTURED)
    partial = cached.with_suffix(".partial")
    # The frame's plate encoding, tools/add_bird.py `write_plate`.
    sprite.save(partial, format="WEBP", quality=90, alpha_quality=100, method=6)
    partial.replace(cached)


def padded_box(box: Sequence[float], size: tuple[int, int], pad: int) -> list[float]:
    """`box`, fractions of a plate of `size`, as fractions of the same plate with `pad` px added on every side."""
    w, h = size
    x0, y0, x1, y1 = box
    return [
        (x0 * w + pad) / (w + 2 * pad),
        (y0 * h + pad) / (h + 2 * pad),
        (x1 * w + pad) / (w + 2 * pad),
        (y1 * h + pad) / (h + 2 * pad),
    ]


def credits_of(names: Iterable[str], manifest: Mapping[str, Mapping[str, str]]) -> dict[str, str]:
    """Plate file -> the credit data/sources.csv gives its source in the frame's `manifest`."""
    with (DATA / "sources.csv").open(newline="") as file:
        credits = {row["source"]: row["credit"] for row in csv.DictReader(file)}
    sources = {name: manifest[f"birds/{name}"]["source"] for name in names}
    missing = sorted(set(sources.values()) - set(credits))
    if missing:
        raise SystemExit(f"data/sources.csv has no credit for {', '.join(missing)}")
    return {name: credits[source] for name, source in sources.items()}


class Prepared(NamedTuple):
    chosen: dict[str, list[tuple[str, str]]]  # puzzle -> (bird, plate file) per day
    ready: dict[str, Path]  # plate file -> its processed copy in the cache
    credits: dict[str, str]  # plate file -> its credit


def prepare(frame: Path, schedule: Mapping[str, Sequence[str]]) -> Prepared:
    """The plate each scheduled day shows, credited and processed into the cache, which then drops every other
    plate. Writes nothing to public/."""
    started = time.monotonic()
    style = frame / STYLE
    manifest = json.loads((style / "manifest.json").read_text())
    plates = ranked(frame)
    chosen = {puzzle: choose(lines, plates) for puzzle, lines in schedule.items()}
    used = sorted({name for days in chosen.values() for _bird, name in days})
    credits = credits_of(used, manifest)

    code = (frame / PAPER).read_bytes() + Path(__file__).read_bytes()
    ready = {name: _cached(style / "birds" / name, code) for name in used}
    todo = [name for name in used if not ready[name].exists()]
    CACHE.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor() as pool:
        # list() is what raises a worker's error here
        list(
            pool.map(
                _process,
                [style / "birds" / name for name in todo],
                itertools.repeat(frame),
                [ready[name] for name in todo],
            )
        )
    kept = set(ready.values())
    for path in CACHE.iterdir():
        if path not in kept:
            path.unlink()
    print(f"plates: {len(todo)} of {len(used)} processed, {time.monotonic() - started:.0f} s")
    return Prepared(chosen, ready, credits)


def write(frame: Path, prepared: Prepared) -> None:
    style = frame / STYLE
    geometry = json.loads((style / "geometry.json").read_text())
    manifest = json.loads((style / "manifest.json").read_text())
    paper = _paper(frame)
    shutil.rmtree(PLATES, ignore_errors=True)
    PLATES.mkdir(parents=True)
    hashed: dict[str, str] = {}
    entries: dict[str, Plate] = {}
    for name, cached in prepared.ready.items():
        # The frame files one picture under two species, each with its own box, so the name
        # hashes the frame's file name too: one plate here is one bird box.
        file_name = f"{hashlib.sha256(name.encode() + cached.read_bytes()).hexdigest()[:12]}.webp"
        hashed[name] = file_name
        shutil.copyfile(cached, PLATES / file_name)
        with Image.open(style / "birds" / name) as source, Image.open(PLATES / file_name) as written:
            box = padded_box(geometry[f"birds/{name}"]["box"], source.size, paper.PAD)
            entries[file_name] = Plate(
                w=written.width,
                h=written.height,
                box=box,
                credit=prepared.credits[name],
                url=manifest[f"birds/{name}"]["url"],
            )

    days = {
        puzzle: [Day(bird=bird, plate=hashed[name]) for bird, name in picks]
        for puzzle, picks in prepared.chosen.items()
    }
    color = "#{:02x}{:02x}{:02x}".format(*paper.TARGET_PAPER)
    puzzles = {"days": days, "plates": entries, "paper": color, "tile": paper.TILE, "epoch": EPOCH.isoformat()}
    (PUBLIC / "data/puzzles.json").write_text(json.dumps(puzzles, ensure_ascii=False))
    paper.paper_tile().save(PUBLIC / "paper.png")
    size = sum(path.stat().st_size for path in PLATES.iterdir())
    print(f"plates: {len(entries)} written, {size / 1e6:.1f} MB")
