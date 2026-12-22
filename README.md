# Nebula Drift

An idle space game. Mine ore, buy drones and ships, colonize planets, forge ore into production and warp for permanent bonuses.

## Run locally

Modules need a web server, so don't open index.html directly.

    python -m http.server 8000

Then open http://localhost:8000

## Publish with GitHub Pages

Repo → Settings → Pages → Deploy from branch → main / root.

## Layout

- data/: balance numbers and content (generators, ores, planets). Tune here first.
- js/: game logic and UI, split by system.
- css/: styles, including popups and effects.
- assets/: art and sound, to be added later.
