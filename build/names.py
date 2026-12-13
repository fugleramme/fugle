"""public/data/names/ and public/data/languages.json: the bird names per language, from OpenFauna.

A language ships when OpenFauna names at least COVERAGE of the plated species. Codes are
BCP 47 (`pt_pt` -> `pt-PT`). `en-GB` is OpenFauna's `en` with its `en_uk` names laid over.
"""

import csv
import io
import json
import shutil
import tarfile
from collections.abc import Iterable, Mapping
from pathlib import Path, PurePosixPath

from build.fetch import CACHE, download
from build.frame import DATA, PUBLIC, aliases, key_of, plate_files, species_of

OUT = PUBLIC / "data/names"
COMMIT = "aaa5539d6d39f2aa815cc72880251eb6a0a29b46"  # tphakala/openfauna main on 2026-12-13
ARCHIVE = f"https://codeload.github.com/tphakala/openfauna/tar.gz/{COMMIT}"
COVERAGE = 0.9


def _locales() -> dict[str, dict[str, str]]:
    """OpenFauna's locale (`pt_pt`) -> scientific name -> common name."""
    archive = download("OpenFauna's bird names", ARCHIVE, CACHE / f"openfauna/{COMMIT}.tar.gz")
    locales: dict[str, dict[str, str]] = {}
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        for member in tar.getmembers():
            path = PurePosixPath(member.name.split("/", 1)[-1])
            if not member.isfile() or path.parent != PurePosixPath("data/locales") or path.suffix != ".json":
                continue
            locales[path.stem] = json.load(tar.extractfile(member))
    return locales


def _code(locale: str) -> str:
    """OpenFauna's `pt_pt` -> `pt-PT`."""
    base, _, region = locale.partition("_")
    return f"{base}-{region.upper()}" if region else base


def _trimmed(names: Mapping[str, str], plated: set[str], current: dict[str, str]) -> dict[str, str]:
    """`names` keyed by plate id, plated species only."""
    keyed = {key_of(sci, current): name.strip() for sci, name in names.items()}
    return {key: name for key, name in sorted(keyed.items()) if key in plated and name}


def names(frame: Path) -> dict[str, dict[str, str]]:
    """Language code -> bird id -> its name there, for every language that ships."""
    current = aliases(frame)
    plated = {species_of(name) for name in plate_files(frame)}
    locales = _locales()
    codes = {_code(locale): named for locale, named in locales.items() if locale != "en_uk"}
    codes["en-GB"] = locales["en"] | locales["en_uk"]
    trimmed = {code: _trimmed(named, plated, current) for code, named in sorted(codes.items())}
    shipped = {code: named for code, named in trimmed.items() if len(named) >= COVERAGE * len(plated)}
    print(f"names: {len(shipped)} languages from OpenFauna {COMMIT[:7]}")
    return shipped


def flags(codes: Iterable[str]) -> dict[str, str]:
    """Language code -> the flag data/flags.csv gives it, for each of `codes`. Catalan has no flag emoji, so it
    borrows Andorra's; Welsh has the Wales flag, written as its tag sequence."""
    with (DATA / "flags.csv").open(newline="") as file:
        table = {row["code"]: row["flag"] for row in csv.DictReader(file)}
    missing = [code for code in codes if code not in table]
    if missing:
        raise SystemExit(f"data/flags.csv has no flag for {', '.join(missing)}")
    return {code: table[code] for code in codes}


def write(named: Mapping[str, Mapping[str, str]], flagged: Mapping[str, str]) -> None:
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    for code, names_there in named.items():
        (OUT / f"{code}.json").write_text(json.dumps(names_there, ensure_ascii=False))
    (PUBLIC / "data/languages.json").write_text(json.dumps(flagged, ensure_ascii=False))
