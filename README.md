# Jogo dos Pontinhos

Dots and boxes with a dice, for two players sharing a tablet.

Play: https://ribeirolabs.github.io/games-pontinhos/

Each player draws their initial by hand. Drawings (PNG) and colors are kept in the browser's local storage.

## Rules

- The board has 6x6 dots (25 boxes, 60 lines). The odd number of boxes means a game can never end in a tie.
- Roll the dice, then draw that many lines. A drawn line cannot be undone.
- Whoever draws the last line of a box owns it. Closing a box gives no extra turn.
- After the last line of a turn, play passes to the other player automatically.
- When every line is drawn, the player with more boxes wins.

## Development

Needs Node 22.18 or newer.

```sh
npm install
npm run dev     # dev server, also reachable from the tablet on the same network
npm test        # game rules
npm run build   # type check and production build
```

- `src/game`: rules as a pure reducer, with tests. Change `DOTS` in `engine.ts` to resize the board, and `--cell` on `.board-grid` in `index.css` to match. Keep the box count odd so there are no ties.
- `src/screens`: start, players, game and podium.
- `src/components`: board, dice and title.
- `src/sound.ts` and `public/sounds`: UI sound effects (made with ElevenLabs). Audio unlocks on the first touch, as tablet browsers require.

## Deploy

Every push to `main` is tested, built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.
Pages must use "GitHub Actions" as its source (Settings > Pages).
