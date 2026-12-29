# Project Ultra

The Origin is a silent, 4-minute 48-second Three.js cinematic for a future browser game.
Follow the Nameless One from the birth of the universe to Shadow Dude’s
awakening in prison. The film ends before gameplay begins.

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

## Preview checkpoints

Use the seek bar to jump to the capsule treatment at 0:57, the spatial
disaster at 1:50, Sector 6 at 2:58 or Energy Inversion at 4:04. Seek back to
the opening and confirm the stars replace the prison. At 4:48, Play or Replay
should restart the film. Check both landscape and portrait layouts.

## Project guide

- [Prologue script](docs/film/scripts/prologue.md) and [timed storyboard](docs/film/storyboards/the-origin.md)
- [Story](docs/story/README.md), [characters](docs/characters/README.md), [world](docs/worldbuilding/README.md) and [game design](docs/game-design/README.md)
- [Architecture](docs/architecture/README.md) explains the source and asset layout.

Keep every repository file in English, including filenames, identifiers,
comments, documentation, configuration descriptions, UI and story text.
