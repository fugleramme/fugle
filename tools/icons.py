"""Writes the site's icons and its link preview, social.png, into public/ from the frame's von Wright Eurasian Eagle-Owl
plate. The icons are made like the frame's own in src/fugleramme/web/static/: the whole plate on the frame's paper, the
small files scaled from the large one.

    uv run python tools/icons.py --frame ../fugleramme
"""

import argparse
from pathlib import Path
from types import ModuleType

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from build.frame import PUBLIC
from build.plates import PAPER, _paper

PLATE = Path("assets/artwork/classic/birds/bubo-bubo-2.webp")
SIZE = 512
# Measured from the frame's icon-512.png: its drawing spans 82.6% of the width and 88.1% of the height, and its middle
# sits at 47.8% of the height.
FILL = (0.826, 0.881)
MIDDLE_Y = 0.478
CORNER = 0.225  # the favicon's corner radius, a share of its side, fitted to the frame's favicon.png
# Levels from the paper that count as drawing rather than halo
INK = 25
SOCIAL = (1200, 630)
FONT = Path("assets/fonts/cormorantgaramond/CormorantGaramond-Italic.ttf")
WEIGHT = 450  # as the page sets its title
BIRD_HEIGHT = 0.82  # of the preview's
GAP = 70  # px between the bird and the words
TITLE_SIZE = 220
TAGLINE_SIZE = 40
LEADING = 18
INK_COLOUR = "#222"  # the page's --ink


def drawing_box(sprite: Image.Image, target: tuple[int, int, int]) -> tuple[int, int, int, int]:
    """The box round a processed sprite's opaque pixels that are not its levelled paper, less the scan's specks of dust
    in the halo."""
    pixels = np.asarray(sprite).astype(np.int16)
    ink = (np.abs(pixels[..., :3] - target).max(axis=-1) > INK) & (pixels[..., 3] > 128)
    left, top, right, bottom = Image.fromarray(ink).convert("L").filter(ImageFilter.MinFilter(3)).getbbox()
    return left - 1, top - 1, right + 1, bottom + 1


def on_paper(
    paper: ModuleType, plate: Image.Image, size: tuple[int, int], fit: tuple[float, float], middle: tuple[float, float]
) -> Image.Image:
    """A sheet of the frame's paper of `size`, with the plate's drawing scaled to fit `fit` and centred on `middle`."""
    # a sprite comes back with `PAD` px added on every side
    x0, y0, x1, y1 = (side - paper.PAD for side in drawing_box(paper.process_sprite(plate, (0, 0)), paper.TARGET_PAPER))
    scale = min(fit[0] / (x1 - x0), fit[1] / (y1 - y0))
    scaled = plate.resize((round(plate.width * scale), round(plate.height * scale)), Image.Resampling.LANCZOS)
    at = (
        round(middle[0] - (x0 + x1) / 2 * scale) - paper.PAD,
        round(middle[1] - (y0 + y1) / 2 * scale) - paper.PAD,
    )
    sprite = paper.process_sprite(scaled, at)
    # the texture runs from the sheet's (0, 0), so the sprite's lines up with it
    sheet = paper.paper_texture(*size)
    sheet.paste(sprite, at, sprite)
    return sheet


def social(paper: ModuleType, plate: Image.Image, font: Path) -> Image.Image:
    """The link preview: the plate large on the left, the name and the tagline on the right, the pair centred."""
    width, height = SOCIAL
    title = ImageFont.truetype(font, TITLE_SIZE)
    tagline = ImageFont.truetype(font, TAGLINE_SIZE)
    for face in (title, tagline):
        face.set_variation_by_axes([WEIGHT])
    x0, y0, x1, y1 = drawing_box(paper.process_sprite(plate, (0, 0)), paper.TARGET_PAPER)
    bird = (BIRD_HEIGHT * height * (x1 - x0) / (y1 - y0), BIRD_HEIGHT * height)
    lines = [(title, "Fugle"), (tagline, "The daily bird-guessing game")]
    words = max(face.getbbox(text)[2] for face, text in lines)
    left = (width - bird[0] - GAP - words) / 2
    sheet = on_paper(paper, plate, SOCIAL, bird, (left + bird[0] / 2, height / 2))
    x = left + bird[0] + GAP
    # a line's ink, from the top of its capitals to the bottom of its descenders
    spans = [(face.getbbox("Fg")[1], face.getbbox("Fg")[3]) for face, _text in lines]
    y = (height - sum(bottom - top for top, bottom in spans) - LEADING * (len(lines) - 1)) / 2
    draw = ImageDraw.Draw(sheet)
    for (face, text), (top, bottom) in zip(lines, spans, strict=True):
        draw.text((x, y - top), text, INK_COLOUR, face)
        y += bottom - top + LEADING
    return sheet


def rounded(image: Image.Image) -> Image.Image:
    """`image` with its corners cut to transparent."""
    mask = Image.new("L", image.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, image.width - 1, image.height - 1), CORNER * image.width, fill=255)
    cut = image.convert("RGBA")
    cut.putalpha(mask)
    return cut


def write(name: str, image: Image.Image, size: int) -> None:
    small = image if image.width == size else image.resize((size, size), Image.Resampling.LANCZOS)
    # the square icons are palette PNGs, as the frame's are; the favicon keeps its alpha
    (small if small.mode == "RGBA" else small.quantize(256)).save(PUBLIC / name, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--frame", type=Path, required=True, help="the fugleramme checkout")
    frame = parser.parse_args().frame
    missing = [path for path in (frame / PAPER, frame / PLATE, frame / FONT) if not path.exists()]
    if missing:
        raise SystemExit(f"{missing[0]} does not exist")
    paper = _paper(frame)
    with Image.open(frame / PLATE) as source:
        plate = source.convert("RGBA")
    # Every image is made before the first is written, so a failure leaves public/ as it was.
    large = on_paper(paper, plate, (SIZE, SIZE), (FILL[0] * SIZE, FILL[1] * SIZE), (SIZE / 2, MIDDLE_Y * SIZE))
    preview = social(paper, plate, frame / FONT).quantize(256)
    write("icon-512.png", large, 512)
    write("icon-192.png", large, 192)
    write("apple-touch-icon.png", large, 180)
    write("favicon.png", rounded(large), 64)
    preview.save(PUBLIC / "social.png", optimize=True)


if __name__ == "__main__":
    main()
