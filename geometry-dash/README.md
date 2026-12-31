# Gristle

Geometry Dash layout (gameplay only, no decoration yet), 1:07, 120 BPM, aimed at Medium to Hard Demon, plus the simulator it was built with.

- `index.html`: playable simulator (touch, keyboard, practice, bot, start at any part, hitboxes, slow motion, own song file). Serve the folder over http, for example `npx http-server geometry-dash`.
- `export/Gristle`: the level, unverified. `export/Gristle_SP`: practice copy with a StartPos at 17 parts. Both as `.gdlvl` and `.gmd`, same content.
- `level.json`: objects, bot inputs and parts. Everything else is generated from or tested against it.

## Song

The level uses the 1:45 cut of "Lost (XVA Remix)" that comes with Slaughterhouse. Its first 34 seconds and its last seconds are a different track, so the level only covers the part in between: it enters at 0:34.9 (`START` in `tools/builder.js`, song offset `kA13` in the export), half a second before drop 1 (0:35.38), and ends on the last hit at 1:41. Drop 1 is wave from start to end: 4x, mini 3x, 4x between saws. Drop 2 (1:03.88) has five wave parts with short parts in other modes between them.

The wave parts are generated from the song: `tools/accents.json` holds how hard kick, bass, snare and hats hit on every sixteenth, and `song()` in `tools/parts.js` searches the line on the 30-unit grid that turns on those hits, stays within half a sixteenth of the beat and does not repeat its own shapes. 57 of 59 strong hits in the wave parts get a turn.

## Rebuild

```
node tools/build.js            # design-a/b/c.js + parts.js -> level.json
node tools/tighten.js          # spikes against sloppy clicks in cube, robot, ball and spider parts
node tools/analyze.js 80 --write   # timing windows, simulated players, places where they die
node tools/leaks.js            # can any portal be missed?
node tools/export.js           # level.json -> .gmd and .gdlvl, read back and replayed
node tools/export.js --at "Build Cube" "Gristle DROP 2"   # one more copy that starts at that part
node tools/shot.js out.png 24500 26000   # picture of a stretch with the bot path
```

## How close is the physics?

240 ticks per second, one collision core (`gdcore.js`) for building, testing and playing. Cube, ship, UFO, wave, mini, dual and gravity portals were checked by replaying recorded human clicks from a real level (`tools/validate-physics.js`, recording not included). Ball, robot, spider, swing, dash orb and speed portal hitboxes are modelled on the game's code but have no recorded clicks behind them, so test those parts in the real game first.

The pass rates come from simulated players with 10 to 20 ms timing error. They are good for comparing parts with each other, not for predicting the real difficulty rating.
