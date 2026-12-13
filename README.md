# Fugle

The daily bird-guessing game based on [fugleramme](https://github.com/arnegiacomo/fugleramme).

<p align="center">
  <img src="docs/hero.gif" width="390"
       alt="A game on a phone: three guesses, the picture showing more of the plate after each, then the answer and confetti">
</p>

Play at **[fugle.arnegiacomo.dev](https://fugle.arnegiacomo.dev)**.

## How to play

You have six guesses to name the bird. Each guess is compared to the answer on weight, group, habitat and food
(and continents in the worldwide puzzle), and the picture zooms out. There are four puzzles each day: Europe, North America, Oceania and
worldwide. Bird names come in about 30 languages.

The plates and the bird list come from fugleramme, the frame that listens for birds and shows them as 1800s
illustrations.

## Running it locally

The data build reads the frame's repository, checked out beside this one at the commit in `frame-commit.txt`. It downloads the bird names and traits the first time and keeps them in `build/.cache/`:

```bash
git clone https://github.com/fugleramme/fugle
git clone --filter=blob:none --no-checkout https://github.com/arnegiacomo/fugleramme
git -C fugleramme checkout "$(cat fugle/frame-commit.txt)"
cd fugle
uv run fugle-build --frame ../fugleramme   # can take a couple of mins the first time
npm ci
npm run dev
```

## Licences

The code is MIT. The plates, from fugleramme, and the bird names, from
[OpenFauna](https://github.com/tphakala/openfauna), are CC BY-SA 4.0. The traits are from AVONET (CC BY 4.0), some
weights from BIRDBASE (Şekercioğlu et al. 2025, CC BY 4.0,
[doi:10.1038/s41597-025-05615-3](https://doi.org/10.1038/s41597-025-05615-3)), and the occurrence data from GBIF.
Credits in the game's footer links to each of them.
The icons and the link preview image are the [von Wright Eurasian Eagle-Owl](https://commons.wikimedia.org/wiki/File:Bird_illustration_from_Svenska_F%C3%A5glar_(Swedish_Birds)_by_the_von_Wright_brothers_from_rawpixel%27s_original_edition_of_the_publication_00021.jpg) from fugleramme, on its paper, CC BY-SA 4.0.

To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md).
