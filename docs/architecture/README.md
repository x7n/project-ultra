# Runtime and asset flow

The entry point owns playback in seconds and freezes the clock in hidden tabs.
Each scene in `src/cinematics/scenes` builds its objects once and returns a
function of absolute time. Keep shot curves in `src/cinematics/timeline` and
test by seeking backward across each cut. Random samples persist for one run.

Viewport sizing lives in `src/core`. Reusable models and materials live in
`src/rendering`, particle helpers in `src/effects` and player styling in
`src/ui`. Gameplay and audio are reserved for later chapters.

Store editable work in `assets/`. Export only runtime files to `public/assets/`.
The Earth coastline file contains the outer rings of Natural Earth's
[public domain](https://www.naturalearthdata.com/about/terms-of-use/)
[110m land polygons](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)
rounded to two decimal degrees in longitude, latitude order.
