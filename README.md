# Murmur v5

A small browser puzzle about listening, imitation and delayed propagation.

## How the game works

Every creature has a voice and listens to one adjacent creature. Its arrow shows which neighbour it listens to. On each beat, all listeners copy their chosen neighbour simultaneously. Ringed soloists keep their own voices.

The player may redirect only a limited number of listening arrows before running the murmur. After the final beat, the board must match the target chorus.

## V5 changes

- Adds three deliberately simple tutorial levels before the original V3 puzzle sequence.
- Tutorial 1 teaches a single arrow and one beat.
- Tutorial 2 demonstrates a voice passing through a chain over two beats.
- Tutorial 3 introduces two soloists and two target regions.
- Locks already-correct listeners during the tutorial so only the relevant arrows can be changed.
- Highlights tutorial listeners with a static outline and `tap` marker.
- Adds a persistent **What to do** card and an optional hint for every puzzle.
- Rewrites the help screen around arrows, soloists, simultaneous beats and the target chorus.
- Shows a compact instruction above the board on phones.
- Replaces the breath-noise sound with a warm musical palette: soft mallet tones, a quiet sustained harmony and a gentle ambient echo.
- Maps the four voice colours to an A-major-seven chord so each beat forms a consonant miniature chorus.
- Adds a short musical note when a listener is turned and a five-note resolving phrase when a puzzle is completed.
- Retains all eight V3 puzzles, random puzzle generation and the V3 Safari rendering fix.

## Site files

- `index.html` — page structure and help content
- `assets/styles.css` — layout, tutorial highlighting and responsive design
- `assets/game.js` — puzzle generation, tutorial levels, game state and synthesised audio
- `assets/murmur-mark.svg` — browser icon

## Running locally

Open `index.html` in a browser. Keep the `assets` folder next to it.

For a local web-server preview, open Terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publishing

Upload the contents of this folder to the web root of any ordinary static host. `index.html` must remain alongside the `assets` folder.
