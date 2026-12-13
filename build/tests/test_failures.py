"""Each way the build stops on data it cannot place, and the one line it says."""

import http.client
import urllib.request
from pathlib import Path

import pytest

from build import names, plates, species
from build.fetch import download

BIRD = {
    "sci": "Avis inventa",
    "en": "Made-up Thrush",
    "mass": "80",
    "order": "Passeriformes",
    "family": "Turdidae",
    "habitat": "Forest",
    "niche": "Invertivore",
    "continents": "europe",
    "regions": "europe",
}


def test_a_sound_bird_builds() -> None:
    assert species.birds({"avis-inventa": BIRD}, {}, {})[0]["group"] == "Thrushes"


def test_an_english_name_in_overrides_wins_over_openfauna() -> None:
    # data/overrides.csv names the Great Auk.
    assert species.birds({"pinguinus-impennis": BIRD}, {"pinguinus-impennis": "Other Auk"}, {})[0]["en"] == "Great Auk"


def test_an_english_name_in_overrides_reaches_the_names_files() -> None:
    named = species.override_english({"en": {"pinguinus-impennis": "Other Auk"}, "en-GB": {}, "de": {}})
    assert named["en"]["pinguinus-impennis"] == named["en-GB"]["pinguinus-impennis"] == "Great Auk"
    assert named["de"] == {}


def test_a_missing_trait() -> None:
    with pytest.raises(SystemExit, match=r"^avis-inventa has no order: add it to data/overrides.csv$"):
        species.birds({"avis-inventa": BIRD | {"order": ""}}, {}, {})


def test_a_family_with_no_row() -> None:
    with pytest.raises(SystemExit, match=r"^data/families.csv has no row for Inventidae \(avis-inventa\)$"):
        species.birds({"avis-inventa": BIRD | {"family": "Inventidae"}}, {}, {})


def test_an_order_with_no_row() -> None:
    with pytest.raises(SystemExit, match=r"^data/orders.csv has no row for Inventiformes \(avis-inventa\)$"):
        species.birds({"avis-inventa": BIRD | {"order": "Inventiformes"}}, {}, {})


def test_a_source_with_no_credit() -> None:
    manifest = {"birds/avis-inventa.webp": {"source": "nobody", "url": ""}}
    with pytest.raises(SystemExit, match=r"^data/sources.csv has no credit for nobody$"):
        plates.credits_of(["avis-inventa.webp"], manifest)


def test_a_language_with_no_flag() -> None:
    with pytest.raises(SystemExit, match=r"^data/flags.csv has no flag for xx$"):
        names.flags(["en", "xx"])


def test_a_download_without_a_network(tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match=r"^Could not fetch AVONET from http://127.0.0.1:9/: "):
        download("AVONET", "http://127.0.0.1:9/", tmp_path / "avonet.zip")
    assert not (tmp_path / "avonet.zip").exists()


def test_a_download_that_drops(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    def dropped(*_args: object, **_kwargs: object) -> None:
        raise http.client.IncompleteRead(b"")

    monkeypatch.setattr(urllib.request, "urlopen", dropped)
    with pytest.raises(SystemExit, match=r"^Could not fetch AVONET from http://127.0.0.1:9/: "):
        download("AVONET", "http://127.0.0.1:9/", tmp_path / "avonet.zip")
