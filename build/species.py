"""public/data/birds.json: one bird per plated species."""

import csv
import hashlib
import io
import json
import zipfile
from collections import Counter
from collections.abc import Mapping
from pathlib import Path
from typing import TypedDict

import openpyxl

from build.fetch import CACHE, download
from build.frame import DATA, PUBLIC, aliases, canonical, countries, key_of, plate_files, records, species_of

REGIONS = ("europe", "north-america", "oceania")
CONTINENTS = ("europe", "africa", "asia", "north-america", "latin-america", "oceania")
# A continent with a smaller share of a species' records holds only its vagrants.
CONTINENT_SHARE = 0.01
# AVONET (Tobias et al. 2022, CC BY 4.0), its eBird sheet: the sheet the frame's body masses come from.
AVONET = "https://ndownloader.figshare.com/files/38429873"  # ELEData.zip
AVONET_MD5 = "ab2db72c48e0200a697c88d95e362380"  # as Figshare lists it
AVONET_SHEET = "ELEData/TraitData/AVONET2_eBird.xlsx"
TRAITS = {"order": "Order2", "family": "Family2", "habitat": "Habitat", "niche": "Trophic.Niche"}
# Every field a bird needs. No regions is a real answer: a bird GBIF records only outside them is
# guessed in worldwide alone.
REQUIRED = ("sci", "en", "mass", *TRAITS, "continents")


class Bird(TypedDict):
    id: str
    sci: str
    en: str
    alt: list[str]
    mass: float
    order: str
    family: str
    group: str
    groupEmoji: str
    habitat: str
    habitatEmoji: str
    food: str
    foodEmoji: str
    continents: list[str]
    regions: list[str]


def _table(name: str) -> dict[str, dict[str, str]]:
    """A data/ CSV keyed by its first column."""
    with (DATA / name).open(newline="") as file:
        rows = list(csv.DictReader(file))
    first = next(iter(rows[0]))
    return {row[first]: row for row in rows}


def _row[T](table: Mapping[str, T], name: str, value: str, key: str) -> T:
    """`table[value]`, read from data/`name` for bird `key`."""
    if value not in table:
        raise SystemExit(f"data/{name} has no row for {value} ({key})")
    return table[value]


def _labels(frame: Path, current: dict[str, str]) -> dict[str, tuple[str, str]]:
    """Species key -> (current scientific name, English name)."""
    labels: dict[str, tuple[str, str]] = {}
    for line in (frame / "assets/bird_labels.txt").read_text().splitlines():
        if "_" not in line:
            continue
        sci, en = line.split("_", 1)
        labels.setdefault(key_of(sci, current), (canonical(sci, current), en.strip()))
    return labels


def _masses(frame: Path, current: dict[str, str]) -> dict[str, str]:
    with (frame / "assets/bird_sizes.csv").open(newline="") as file:
        return {key_of(row["scientific_name"], current): row["mass_g"] for row in csv.DictReader(file)}


def _traits(plated: set[str], current: dict[str, str]) -> dict[str, dict[str, str]]:
    """Species key -> its AVONET order, family, habitat and niche, plated species only."""
    archive = download("AVONET", AVONET, CACHE / f"avonet/{AVONET_MD5}.zip")
    if hashlib.md5(archive).hexdigest() != AVONET_MD5:
        raise SystemExit(f"build/.cache/avonet/{AVONET_MD5}.zip does not match Figshare's checksum: delete it")
    sheet = zipfile.ZipFile(io.BytesIO(archive)).read(AVONET_SHEET)
    rows = openpyxl.load_workbook(io.BytesIO(sheet), read_only=True)["AVONET2_eBird"].iter_rows(values_only=True)
    head = [str(cell) for cell in next(rows)]
    found: dict[str, dict[str, str]] = {}
    for row in rows:
        cell = dict(zip(head, row, strict=False))
        key = key_of(str(cell["Species2"]), current)
        if key not in plated:
            continue
        values = {field: str(cell[column]) for field, column in TRAITS.items()}
        found[key] = {field: "" if value == "NA" else value for field, value in values.items()}
    return found


def _ranges(frame: Path) -> dict[str, tuple[list[str], list[str]]]:
    """Species key -> (continents holding at least CONTINENT_SHARE of its records, regions with any)."""
    continent_of = countries()
    totals: dict[str, Counter[str]] = {}
    for code, counts in records(frame).items():
        if code not in continent_of:
            continue
        for key, count in counts.items():
            totals.setdefault(key, Counter())[continent_of[code]] += count
    ranges: dict[str, tuple[list[str], list[str]]] = {}
    for key, by_continent in totals.items():
        total = by_continent.total()
        continents = [c for c in CONTINENTS if by_continent[c] >= CONTINENT_SHARE * total]
        regions = [r for r in REGIONS if by_continent[r] > 0]
        ranges[key] = (continents, regions)
    return ranges


def sources(frame: Path) -> dict[str, dict[str, str]]:
    """Species key -> what the frame, AVONET and GBIF say of it, for every plated species. A field they
    leave out is missing or empty."""
    current = aliases(frame)
    keys = sorted({species_of(name) for name in plate_files(frame)})
    labels = _labels(frame, current)
    masses = _masses(frame, current)
    traits = _traits(set(keys), current)
    ranges = _ranges(frame)
    found: dict[str, dict[str, str]] = {}
    for key in keys:
        sci, en = labels.get(key, ("", ""))
        continents, regions = ranges.get(key, ([], []))
        found[key] = {
            "sci": sci,
            "en": en,
            "mass": masses.get(key, ""),
            **traits.get(key, {}),
            "continents": " ".join(continents),
            "regions": " ".join(regions),
        }
    return found


def birds(
    found: Mapping[str, Mapping[str, str]], american: Mapping[str, str], british: Mapping[str, str]
) -> list[Bird]:
    """One bird per species in `found`, data/overrides.csv laid over it, named from OpenFauna's `american`
    and `british` English where they have the bird and data/overrides.csv does not name it."""
    overrides = _table("overrides.csv")
    orders, families = _table("orders.csv"), _table("families.csv")
    habitats, foods = _table("habitats.csv"), _table("food.csv")

    result: list[Bird] = []
    for key, sourced in found.items():
        overridden = {field: value for field, value in overrides.get(key, {}).items() if value and field != "key"}
        fields = {**sourced, **overridden}
        missing = [field for field in REQUIRED if not fields.get(field)]
        if missing:
            raise SystemExit(f"{key} has no {', '.join(missing)}: add it to data/overrides.csv")
        order = _row(orders, "orders.csv", fields["order"], key)
        habitat = _row(habitats, "habitats.csv", fields["habitat"], key)
        food = _row(foods, "food.csv", fields["niche"], key)
        en = overridden.get("en") or american.get(key, fields["en"])
        result.append(
            Bird(
                id=key,
                sci=fields["sci"],
                en=en,
                alt=list(dict.fromkeys(name for name in (british.get(key), fields["en"]) if name and name != en)),
                mass=float(fields["mass"]),
                order=fields["order"],
                family=fields["family"],
                group=_row(families, "families.csv", fields["family"], key)["name"],
                groupEmoji=order["emoji"],
                habitat=habitat["name"],
                habitatEmoji=habitat["emoji"],
                food=food["food"],
                foodEmoji=food["emoji"],
                continents=fields["continents"].split(),
                regions=fields["regions"].split(),
            )
        )
    return result


def override_english(named: Mapping[str, Mapping[str, str]]) -> dict[str, Mapping[str, str]]:
    """`named`, the names per language, with each English name data/overrides.csv gives laid over `en` and
    `en-GB`, the names the game shows in English."""
    overridden = {key: row["en"] for key, row in _table("overrides.csv").items() if row["en"]}
    return {**named, "en": {**named["en"], **overridden}, "en-GB": {**named["en-GB"], **overridden}}


def write(result: list[Bird]) -> None:
    (PUBLIC / "data").mkdir(parents=True, exist_ok=True)
    (PUBLIC / "data/birds.json").write_text(json.dumps(result, ensure_ascii=False))
    print(f"birds.json: {len(result)} species")
    print("  per region:", ", ".join(f"{r} {sum(r in b['regions'] for b in result)}" for r in REGIONS))
    print("  per continent:", ", ".join(f"{c} {sum(c in b['continents'] for b in result)}" for c in CONTINENTS))
