# Runtime and asset flow

The entry point owns playback in seconds and freezes the clock in hidden tabs.
Each scene in `src/cinematics/scenes` builds its objects once and returns a
function of absolute time. Keep shot curves in `src/cinematics/timeline` and
test by seeking backward across each cut. Random samples persist for one run.

Viewport sizing lives in `src/core`. Reusable models and materials live in
`src/rendering`, particle helpers in `src/effects` and player styling in
`src/ui`. Gameplay and audio are reserved for later chapters.

Store editable work in `assets/`. Export only runtime files to `public/assets/`.

The director shares a camera and renderer between the opening and later
sets. The time within each shot drives camera moves, skeletal rotations,
power streams and captions. The actor rig rotates joints in their bind
frames. Static architecture is batched by surface material. A prefiltered
room environment supplies indirect light alongside directional shadows.

## Asset credits

- Earth day and cloud maps by [Solar System Scope](https://www.solarsystemscope.com/textures/),
  distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  The [day map](https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg)
  and [cloud map](https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg)
  are stored unchanged as `daymap.jpg` and `clouds.jpg`. The renderer layers
  them under an atmospheric rim shader.
- `figure.glb` is the Superhero Male rig from [Quaternius Universal Base
  Characters](https://quaternius.com/packs/universalbasecharacters.html),
  released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
  The [GLB packaging](https://github.com/programasweights/avatar/blob/main/ASSETS.md)
  omits textures. This project supplies its own materials, costumes and motion.
