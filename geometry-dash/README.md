# Gristle

Geometry Dash layout (gameplay only, no decoration yet), 1:45, 120 BPM, aimed at Medium to Hard Demon, plus the simulator it was built with.

- `index.html`: playable simulator (touch, keyboard, practice, bot, start at any part, hitboxes, slow motion, own song file). Serve the folder over http, for example `npx http-server geometry-dash`.
- `export/Gristle`: the level, unverified. `export/Gristle_SP`: practice copy with a StartPos at 26 parts. Both as `.gdlvl` and `.gmd`, same content.
- `level.json`: objects, bot inputs and parts. Everything else is generated from or tested against it.

## Rebuild

```
node tools/build.js            # design-a/b/c.js -> level.json
node tools/tighten.js          # spikes against sloppy clicks in cube, robot, ball and spider parts
node tools/analyze.js 80 --write   # timing windows, simulated players, places where they die
node tools/leaks.js            # can any portal be missed?
node tools/export.js           # level.json -> .gmd and .gdlvl, read back and replayed
node tools/export.js --at "Silence" "Gristle DROP"   # one more copy that starts at that part
node tools/shot.js out.png 24500 26000   # picture of a stretch with the bot path
```

## How close is the physics?

240 ticks per second, one collision core (`gdcore.js`) for building, testing and playing. Cube, ship, UFO, wave, mini, dual and gravity portals were checked by replaying recorded human clicks from a real level (`tools/validate-physics.js`, recording not included). Ball, robot, spider, swing, dash orb and speed portal hitboxes are modelled on the game's code but have no recorded clicks behind them, so test those parts in the real game first.

The pass rates come from simulated players with 10 to 20 ms timing error. They are good for comparing parts with each other, not for predicting the real difficulty rating.
