# Zen Garden

[![Zen Garden: Take a peaceful break and create your own zen garden.](public/social-preview.png)](https://zen-garden.app/)

A small meditative game for [zen-garden.app](https://zen-garden.app/). You start with one tile of raked sand in a dense Japanese forest. Click the deck to draw a tile, set it down next to the garden, and read the saying that comes with it. There is no way to lose.

## How it plays

- **Draw**: click the face-down deck in the top right corner. The tile is held up in the middle for a moment, then waits at the bottom of the screen until it is placed.
- **Place**: every free spot next to the garden lights up. Click one and the tile drops in with a thump.
- **Let go**: press Escape, or click the forest, to let go of the tile in hand. A tile drawn from the deck is discarded and another can be drawn; a tile picked up to be moved goes back where it was.
- **Read**: each tile carries a saying, shown when it is placed and again whenever it is clicked.
- **Move**: click a tile on the edge of the garden and a Move button appears over it. It picks the tile back up, as if just drawn, to be set down somewhere else. Tiles with a neighbour on every side stay put, and so does a tile that is the only link to another part of the garden. Moving a tile scores nothing.
- **Remove**: the round ✕ button beside Move takes the tile out of the garden for good. It is offered for the same tiles as Move, so the garden never gets a hole in it. Points already earned are kept.
- **Score**: one Zen Point (ZP) for each new tile placed, and one for clicking a placed tile, at most once every 30 seconds per tile. Wind chimes ring at 10, 20, 30 points and so on.
- **Move around**: drag to pan. Zoom with the mouse wheel, a trackpad or two-finger pinch, the on-screen buttons, or the `+`, `-` and `0` keys. This is the same camera as WikiTown's.
- **Header**: About, copy or share the link, mute all sound, or start over (which asks first).

The garden, the tile in hand, the score and the mute setting are kept in the browser's `localStorage`, so the garden is still there the next day. Nothing leaves the device.

## The deck

There are 31 kinds of tile, and every kind is equally likely: 3.2% per draw, 1 in 31. One deck holds 2 of each kind, 62 cards. It is shuffled with the browser's cryptographic random source and dealt from the top; when the last card is drawn a new deck is shuffled, so it never runs out. Every kind therefore turns up exactly twice in each run of 62 draws.

The tiles: raked gravel, raked sand rings, rock in sand, two rocks, mossy rocks, smooth pebbles, ornamental grass, dry streambed, bonsai tree, black pine, maple, bamboo grove, stone lantern, tsukubai basin, lily pond, pine by the pond, stone pagoda, bridge over the creek, Buddha statue, tea house, wooden pagoda, shishi-odoshi, koi pond, waterfall, cherry blossom, azaleas, camellia, peonies, lotus pond, neko the cat and shiba inu.

To change how many of each kind are in a deck, edit `COPIES` in `src/data/tiles.js`.

## Sound

Every sound is made in the browser with the Web Audio API; there are no audio files. The music is composed as it plays (a drone, slow chords and scattered plucked notes on a five-note scale), so it has no loop point. Browsers only allow sound after a first click, tap or key press, so the music starts then.

## Development

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev      # local dev server with hot reload
npm run build    # production build in dist/
npm run preview  # serve the production build locally
```

The build is a static site with relative asset paths.

## Deploying

```sh
npm run deploy   # builds, then publishes dist/ to the gh-pages branch
```

GitHub Pages serves the build at `g1eb.github.io/ZenGarden/`, and the nginx server for zen-garden.app fetches it from there and keeps a copy. There is deliberately no `CNAME` file: the domain points at that server, not at GitHub.

`scripts/server/errors/` holds the two pages nginx shows for errors it produces itself: `429.html` when a visitor is rate-limited and `50x.html` when the site cannot be fetched. They are self-contained (no scripts, fonts or images to load); copy them to the server by hand. `public/404.html` is the page GitHub Pages serves for an address that does not exist.

## Sharing and installing

`index.html` carries the Open Graph and X card tags, and `public/social-preview.png` (1200 by 630) is the picture link previews show. `public/manifest.webmanifest` and the icons beside it let the game be installed: Add to Home Screen on iPhone and iPad, Add to Dock in Safari on a Mac, Install app in Chrome and Edge. It is not an offline app: there is no service worker, so it needs a connection to open.

## Project layout

- `src/data/`: the content. `tiles.js` lists the kinds of tile, `art.js` holds the drawings, `sayings.js` the sayings.
- `src/game/`: hexagon geometry, the shuffled deck, and saving and loading the garden.
- `src/map/`: `MapController`, the camera (drag, wheel, pinch, keys), ported from WikiTown.
- `src/audio/engine.js`: the music and every sound.
- `src/components/`: the React components and their styles. `forest.js` draws the wallpaper.
- `src/config.js`: tuning values such as zoom limits, how long a tile rests and how long a saying stays up.

To add a tile: a row in `tiles.js`, a drawing in `art.js` and a few sayings in `sayings.js`.

## Built with

[React](https://react.dev/), [Vite](https://vite.dev/), [GSAP](https://gsap.com/) and [clicker-js](https://github.com/g1eb/clicker-js), which counts the Zen Points.
