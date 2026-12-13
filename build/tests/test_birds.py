"""Checks public/data/birds.json, as `uv run fugle-build` last wrote it, against the contract."""

import json
from typing import Any

from build.frame import PUBLIC
from build.species import CONTINENTS, REGIONS

FIELDS = {
    "id": str,
    "sci": str,
    "en": str,
    "alt": list,
    "mass": float,
    "order": str,
    "family": str,
    "group": str,
    "groupEmoji": str,
    "habitat": str,
    "habitatEmoji": str,
    "food": str,
    "foodEmoji": str,
    "continents": list,
    "regions": list,
}


def _birds() -> list[dict[str, Any]]:
    loaded: list[dict[str, Any]] = json.loads((PUBLIC / "data/birds.json").read_text())
    return loaded


def test_every_field_is_present_and_typed() -> None:
    for bird in _birds():
        assert set(bird) == set(FIELDS), bird["id"]
        for field, kind in FIELDS.items():
            assert isinstance(bird[field], kind), (bird["id"], field)


def test_no_field_is_empty_but_alt_and_regions() -> None:
    for bird in _birds():
        for field, value in bird.items():
            assert value or field in ("alt", "regions"), (bird["id"], field)


def test_regions_and_continents_are_valid() -> None:
    for bird in _birds():
        assert set(bird["regions"]) <= set(REGIONS), bird["id"]
        assert set(bird["continents"]) <= set(CONTINENTS), bird["id"]
