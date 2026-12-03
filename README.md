# Block Dodger

A small browser game: steer a paddle, dodge the falling blocks, catch the coins. Runs offline in
the browser from `game/index.html`; no build step, no dependencies.

## Play

Open `game/index.html` in a browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

Controls: arrow keys or `A`/`D` to steer, `Space` to start or restart, `P` to pause.

## Screenshots

`shots.json` lists the screenshot scenes (`?shot=start|play|end&seed=1`) the entry ships.

## Entry

`node main.ts` stages the game and screenshots into the output directory and writes the dossier.
