# Fugle

A daily bird-guessing game: name the bird in a plate from [fugleramme](https://github.com/arnegiacomo/fugleramme) in six guesses. A static site in vanilla TypeScript and Vite, with no backend.
A Python build (`build/`, run with uv) writes the game's data and plates into `public/` from the frame's repository, checked out beside this one.
Four puzzles a day (Europe, North America, Oceania, worldwide), each with its answer list in `schedule/`.

## Commands

```bash
uv run fugle-build --frame ../fugleramme    # public/ and schedule/; minutes when the plates are not cached
npm run dev                                 # the game on :5173
uv run ruff format && uv run ruff check && uv run pytest -q && npm run check && npm test -- --run
npm run hero -- http://localhost:5173/      # rerecord docs/hero.gif against a running dev server
```

## Constraints the code does not show

- The frame is the read-only source of the plates and the data. Pull requests are checked against the commit in `frame-commit.txt`; CI on main, on every push and once a week, moves the pin to the frame's latest commit and commits it with the appended schedule. A bird the sources miss stops the build with one line naming the file in `data/` to add a row to.
- The repository holds what people wrote (the tables in `data/`), the schedule and the pin. The schedule is the one file with memory. The bird names (OpenFauna) and traits (AVONET) follow from sources pinned in `build/names.py` and `build/species.py`, so the build downloads them into `build/.cache/` and writes them only to `public/`.
- The schedule files are append-only, since changing a written line can change a puzzle players have already played. The build keeps each 60 days ahead of today. The first line is puzzle 0 on `EPOCH` in `build/schedule.py`, which reaches the game in `puzzles.json`.
- `src/game/` is pure logic with no DOM, and holds the data contract between the build and the game in `types.ts`.
- Interface text is English and plain; bird names are translated. The share text must never hint at the answer.
- No runtime dependency without asking. Every push to main is released and deployed, and the commit type decides the version bump.
- The site's address lives in `index.html`, `public/robots.txt`, `public/sitemap.xml`, `src/game/share.ts` and the README, and moves together.

## Working style

- When uncertain about the right approach, ask rather than assume
- Prefer less code over more - simplicity is a feature
- It is always valid to pause mid-task and question whether the current approach is right - surface doubts rather than push through them
- When making a non-obvious decision, briefly explain the reasoning. Go deeper when asked
- If a different tool, library, or approach would fit better than what is already in use, briefly recommend it with the tradeoff. Never silently substitute
- When reviewing, be strict and objective
- Do not widen scope past what was asked. A related improvement you spotted is a suggestion, not part of the change
- Answer the question that was asked, not adjacent ones
- No trailing "here's what I did" summaries - the diff says it

## Code style

- Flat functions: early returns and guard clauses over nested branches
- Keep error checking simple and flat - no overly verbose defensive code
- Avoid mutation; prefer immutable values
- Prefer static over dynamic: explicit types, pure functions, no runtime magic
- Comments are for non-trivial decisions, external references, or genuinely non-obvious logic; never for narrating what the code does
- English for code, comments, identifiers, commit messages and the UI, though this is a Norwegian-context repo

## Documentation and writing

- Document what is there, not the diff - how the code works now, never how it changed
- Keep the language simple and direct - no fluff
- Preserve the structure and voice of user-authored prose. Make targeted edits rather than replacing it wholesale
- Do not make up or embellish content. Rephrasing is fine, inventing is not
- Sentence case for headers, not title case
- Never use em dashes. Use spaced hyphens ` - ` instead

## Commits

- Commit, push, dispatch a release or post to GitHub only when asked
- No AI co-author or generated-by trailers - this overrides the harness default
- `type: #ref description` or `type(scope): #ref description`, subject only. Include a scope only when it meaningfully narrows the change. If no issue is apparent, ask; omit the ref if there is none
