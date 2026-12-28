# Jogo dos Pontinhos

Dots and boxes with a dice, for two players sharing a tablet or phone, or online with one device each. Works in landscape and portrait.

Play: https://ribeirolabs.github.io/games-pontinhos/

Each player draws their initial by hand. Drawings (PNG) and colors are kept in the browser's local storage.

## Rules

- The board has 6x6 dots (25 boxes, 60 lines). The odd number of boxes means a game can never end in a tie.
- Roll the dice (tap it, or press space on a keyboard), then draw that many lines. A drawn line cannot be undone.
- Whoever draws the last line of a box owns it. Closing a box gives no extra turn.
- After the last line of a turn, play passes to the other player automatically.
- When every line is drawn, the player with more boxes wins.

## Online

One player makes a room and shares its link, QR code or 4-character code. The match starts by itself when the other player enters. The room server rolls the dice and checks every line, using the same rules as the shared tablet.

If someone loses the signal or closes the page, the match pauses with that player marked as away, and opening the link again brings them back. A room closes 30 minutes after everyone is gone.

Rooms come from [@ribeirolabs/multiplayer](https://github.com/ribeirolabs/multiplayer), on a Cloudflare Worker with one Durable Object per room.

## Development

Needs Node 22.19 or newer.

```sh
npm install
npm run dev     # dev server, also reachable from the tablet on the same network
npm test        # game and room rules
npm run build   # type check and production build, in dist/

npm run dev:server   # rooms on this computer, beside `npm run dev`. Needs dist/, so build once first
```

- `src/game`: rules as a pure reducer, with tests. Change `DOTS` in `engine.ts` to resize the board, and `--cell` on `.board-grid` in `index.css` to match. Keep the box count odd so there are no ties.
- `src/online/room.ts`: the online match, as pure functions that run on the server. Raise `version` when its state or actions change.
- `src/online/packedDrawing.ts`: shrinks a drawn initial to fit in one message.
- `server` and `wrangler.jsonc`: the Worker.
- `src/screens`: start, players, game, podium, and the online screens.
- `src/components`: board, dice and title.
- `src/index.css`: sizes are in `rem`, scaled so the design always fits the screen. Portrait has its own section at the end.
- `src/sound.ts` and `public/sounds`: UI sound effects (made with ElevenLabs). Audio unlocks on the first touch, as tablet browsers require.

## Deploy

Every push to `main` is tested, built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.
Pages must use "GitHub Actions" as its source (Settings > Pages).

The room server is the `pontinhos` Cloudflare Worker, at https://pontinhos.ribeirolabs.games. It also serves its own copy of the game. Cloudflare publishes it on every push to `main`, with build command `npm run build` and deploy command `npx wrangler deploy`. By hand: `npx wrangler login`, `npm run build` and `npx wrangler deploy`.

The GitHub Pages copy uses the same rooms, through `VITE_SERVER_URL` in `deploy.yml`. Without that address it hides the online button.

Other sites that use the rooms must be in `ALLOWED_ORIGINS` in `wrangler.jsonc`.
