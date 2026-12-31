# Gristle

Fully decorated Geometry Dash level, 1:08, 120 BPM, aimed at Medium to Hard Demon, plus the simulator it was built with. **Warning: flashes, screen shake and fast colour changes.**

- `index.html`: playable simulator (touch, keyboard, practice, bot, start at any part, hitboxes, slow motion, own song file, deco full / calm / off). Serve the folder over http, for example `npx http-server geometry-dash`.
- `export/Gristle`: the level, unverified. `export/Gristle_SP`: practice copy with a StartPos at 19 parts. Both as `.gdlvl` and `.gmd`, same content.
- `level.json`: gameplay objects, bot inputs and parts. `deco.json`: the drawings with their colours, groups and triggers. Everything else is generated from or tested against these two.

## Song

The level uses the 1:45 cut of "Lost (XVA Remix)" that comes with Slaughterhouse. Its first 34 seconds and its last seconds are a different track, so the level only covers the part in between: it enters at 0:34.0 and ends on the last hit at 1:42.

`tools/measure-beats.sh` measures the beat from the player's own file. The grid is 0.692 s + n * 0.125 s (120 BPM, sixteenths), drop 1 hits at 0:35.442 and drop 2 at 1:03.942. An earlier version used 0.629 s and was 63 ms early everywhere. Now 133 of 135 wave inputs and 63 of 76 presses in the other parts (ship excluded, it is steered freely) are within 5 ms of the grid.

## Gameplay

21 parts, no two next to each other in the same mode. Both drops are fast waves. After every portal there is time to react before the first tight input: the shortest is 0.20 s (dual and flip wave, where the line just goes on), after the mini portals it is 0.52 s and 0.69 s. `tools/react.js` measures this.

## Deco

About 66,000 objects made of five basic shapes that exist in the game (square, triangle, circle, ring, glow), so nothing here is copied artwork. `tools/art.js` holds the drawings (skulls, eyes, hooks, gears, hands), `tools/deco-a/b/c.js` one scene per part, `tools/scene.js` blocks, spikes, saws, portals and orbs, `tools/deco.js` the engine. `fx.js` works out every colour, group and camera value at a given tick, `gl.js` draws it with WebGL2, and `tools/export.js` writes the same thing as real objects and triggers. Gameplay blocks stay solid under the drawings but are hidden.

## Rebuild

```
node tools/build.js            # design-a/b/c.js + parts.js -> level.json
node tools/tighten.js          # spikes against sloppy clicks in cube, robot, ball and spider parts
node tools/analyze.js 80 --write   # timing windows, simulated players, places where they die
node tools/leaks.js            # can any portal be missed?
node tools/react.js            # time between a portal and the first tight input
node tools/deco-build.js       # scenes -> deco.json and tools/deco-gd.json
node tools/export.js           # -> .gmd and .gdlvl, read back and replayed (--layout: without deco)
node tools/check-deco.js       # plays the exported triggers and compares them with the simulator
node tools/flash.js            # counts light flashes per second
node tools/look.js out.png 3 640 7500 11200   # pictures at these ticks, 3 per row
```

## How close is the physics?

240 ticks per second, one collision core (`gdcore.js`) for building, testing and playing. Cube, ship, UFO, wave, mini, dual and gravity portals were checked by replaying recorded human clicks from a real level (`tools/validate-physics.js`, recording not included). Ball, robot, spider, swing, dash orb and speed portal hitboxes are modelled on the game's code but have no recorded clicks behind them, so test those parts in the real game first.

The pass rates come from simulated players with 10 to 20 ms timing error. They are good for comparing parts with each other, not for predicting the real difficulty rating.
