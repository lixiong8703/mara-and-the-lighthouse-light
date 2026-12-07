# Mara and the Lighthouse Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lixiong8703/mara-and-the-lighthouse-light/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lixiong8703/mara-and-the-lighthouse-light/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point and click adventure for the [make.fun "best point and click game" bounty](https://make.fun/c/best-point-and-click-game-20261206-2000). It runs in a desktop browser from static files, with no network request.

## The game

Mara, a young lighthouse keeper, must relight the lamp before the storm night. Click the glowing spots to walk there: talk to old Captain Brine (he remembers what you have done), open Granddad's tool chest with the brass key, oil the great brass lamp, and strike the spark that brings the light back.

- A hand-painted dusk scene: lighthouse, cottage, sea, cliff, fireflies and gulls
- Four usable hotspots: Captain Brine, the brass lamp, the old chest, the telescope
- A story-driven puzzle chain (talk → key → oil → spark), with story answers for wrong combinations
- An NPC who remembers: the captain's lines change as you solve each step
- Inventory satchel with the Brass Key and the Oil Can (a Flint Striker joins it from the chest)
- Keyboard play: `1/2/3` pick items, `Tab` cycles hotspots, `Space`/`Enter` confirms, `Esc` closes dialogue

## Play it

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

## Screenshots

![Cover — the opening scene](screenshots/1-cover.jpg)
![Talking to Captain Brine](screenshots/2-talk.jpg)
![The chest, just opened](screenshots/3-chest.jpg)
![The lamp lit — the light is back](screenshots/4-lit.jpg)

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `game/index.html` — the page; `game/src/` holds one job per file: `config`, `random`, `story`, `world`, `input`, `render`, `shots`, `sound`, `main`
- `screenshots/` — four real renders of the game's own code (see `shots.json` for the staged scenes)
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged

## License

MIT — see [LICENSE](LICENSE).
