# Contributing

| You have | Where it goes |
| --- | --- |
| A fix | **A PR.** No issue needed. |
| Something is broken | **A [bug report](https://github.com/fugleramme/fugle/issues/new/choose)** |
| A missing bird, a wrong plate or new artwork | **[fugleramme](https://github.com/arnegiacomo/fugleramme/blob/main/CONTRIBUTING.md)** - the game only reads its plates |
| A wrong bird name | **[OpenFauna](https://github.com/tphakala/openfauna)** - the names come from there |

Everyone taking part in the project agrees to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Running it locally

Set it up as [the README](README.md#running-it-locally) describes. CI runs these, in this order:

```bash
uv run ruff format --check
uv run ruff check
uv run fugle-build --frame ../fugleramme
uv run pytest -q
npm run check
npm test -- --run
npm run build
```

## The weekly sync

Every Monday, on every push to main, and when run by hand, CI moves `frame-commit.txt` to fugleramme's latest commit, builds, and commits the pin and the days it appended to `schedule/`.
The build stops when a new bird needs something only a person can supply: a field the sources do not give, or a family, order, habitat, food, plate source or language with no row in `data/`. Its one line of output names the file to add the row to, and the next run picks it up.

## Commit messages

Conventional commits, with the issue number if there is one: `fix: #12 keep long names from clipping`.
PRs are squashed and every push to main is released, so the PR title decides the bump: `feat` a minor, `fix` and `perf` a patch, anything else none.
