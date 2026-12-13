"""Reads the fugleramme repository, which is read-only to this build."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
PUBLIC = ROOT / "public"

STYLE = Path("assets/artwork/classic")


def _shape(scientific_name: str) -> str:
    return scientific_name.strip().lower().replace(" ", "-")


def aliases(frame: Path) -> dict[str, str]:
    """Legacy key -> current scientific name, as the frame's `names` reads it."""
    loaded: dict[str, str] = json.loads((frame / "assets/birdnet_aliases.json").read_text())
    return {_shape(old): new.strip() for old, new in loaded.items() if _shape(old) != _shape(new)}


def canonical(scientific_name: str, current: dict[str, str]) -> str:
    """The current scientific name, in its "Genus species" shape."""
    return current.get(_shape(scientific_name), scientific_name.strip())


def key_of(scientific_name: str, current: dict[str, str]) -> str:
    """ "Turdus merula" -> "turdus-merula", under the current name."""
    return _shape(canonical(scientific_name, current))


def plate_files(frame: Path) -> list[str]:
    """Every plate file name in the style, hybrids left out."""
    return sorted(p.name for p in (frame / STYLE / "birds").glob("*.webp") if "-x-" not in p.stem)


def species_of(file_name: str) -> str:
    """ "turdus-merula-2.webp" -> "turdus-merula"."""
    return re.sub(r"-\d+$", "", file_name.removesuffix(".webp"))


def records(frame: Path) -> dict[str, dict[str, int]]:
    """Country code -> species key -> GBIF records there, every species in the snapshot."""
    current = aliases(frame)
    snapshot = json.loads((frame / "hooks/species_by_country.json").read_text())
    counts: dict[str, dict[str, int]] = {}
    for code, country in snapshot["countries"].items():
        keyed: dict[str, int] = {}
        for binomial, count in country["records"].items():
            key = key_of(binomial, current)
            keyed[key] = keyed.get(key, 0) + count
        counts[code] = keyed
    return counts


def countries() -> dict[str, str]:
    """Country code -> continent, Antarctica left out."""
    loaded: dict[str, str] = json.loads((DATA / "countries.json").read_text())
    return loaded
