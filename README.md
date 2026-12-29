# Project Ultra

The Origin is a silent, 75-second Three.js cinematic for a future browser game.
Watch two particles collide, the Nameless One take shape and Earth emerge.

## Run locally

Use Node.js 24 with npm and a WebGL 2 browser.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Playback starts automatically. Use the
bottom controls to pause, resume, replay or scrub. The last frame holds.
Run `npm run build` for TypeScript checks and production output in `dist/`.
Run `npm run preview` to serve that build locally.

## Project guide

- [Five-minute prologue](docs/film/scripts/prologue.md) and [timed storyboard](docs/film/storyboards/the-origin.md)
- [Story](docs/story/README.md), [characters](docs/characters/README.md), [world](docs/worldbuilding/README.md) and [game design](docs/game-design/README.md)
- [Architecture](docs/architecture/README.md) explains the source and asset layout.

Keep every repository file in English, including filenames, identifiers,
comments, documentation, configuration descriptions, UI and story text.
