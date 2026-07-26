# Murmur v6.0

A small browser puzzle about listening, imitation and delayed propagation.

## How the game works

Every creature has a voice and listens to one adjacent creature. Its arrow shows which neighbour it listens to. On each beat, all listeners copy their chosen neighbour simultaneously. Ringed soloists keep their own voices.

The player may redirect only a limited number of listening arrows before starting the murmur. After the final beat, the board must match the target chorus.

## V6.0 changes

- Changes the action button to use unambiguous state-specific wording:
  - **Start murmur** before playing the current arrangement.
  - **Try murmur again** after an unsuccessful run.
  - **Next puzzle** after solving a level.
- Adds a discreet visible `v6.0` badge beside the Murmur title, as well as versioned page metadata.
- Expands the main sequence from eight to twenty puzzles while preserving all existing tutorials and V3/V5 levels.
- Adds three more 5×5 puzzles followed by nine 6×6 puzzles with longer routes, tighter redirect budgets and progressively harder target regions.
- Rebuilds the musical response around a custom glass-and-mallet instrument.
- Each beat now plays both a consonant chord and a small spatial melody derived from the cells that changed, so different boards create different musical phrases.
- Adds a light chorus, dual filtered echoes, stereo movement, warmer sustained harmony and a more musical completion phrase.
- Keeps the audio fully synthesised in the browser with no external files or downloads.

## Site files

- `index.html` — page structure and help content
- `assets/styles.css` — layout, tutorial highlighting and responsive design
- `assets/game.js` — puzzle generation, tutorials, level sequence, game state and synthesised audio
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
