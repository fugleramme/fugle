"""The build's downloads, kept in build/.cache/ so a build with the cache filled needs no network."""

import http.client
import urllib.request
from pathlib import Path

from build.frame import ROOT

CACHE = ROOT / "build/.cache"


def download(what: str, url: str, path: Path) -> bytes:
    """`url`'s bytes, fetched only when `path` does not hold them. `path` names the pin, so a new pin fetches again."""
    if path.exists():
        return path.read_bytes()
    request = urllib.request.Request(url, headers={"User-Agent": "python-urllib"})
    try:
        with urllib.request.urlopen(request, timeout=600) as response:
            data: bytes = response.read()
    except (OSError, http.client.HTTPException) as error:
        raise SystemExit(f"Could not fetch {what} from {url}: {error}") from None
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return data
