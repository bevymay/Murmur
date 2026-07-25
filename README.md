# Murmur v3

A small browser puzzle about listening, imitation and delayed propagation.

## Game brief

Every creature has a voice and listens to one adjacent creature. On each beat, all creatures copy their chosen neighbour simultaneously. Ringed soloists keep their own voices.

The player may redirect only a limited number of listening arrows before running the murmur. After the final beat, the board must match the target chorus.

### Design goals

- One simple interaction: tap a creature to rotate its listening direction.
- Short puzzles suited to phones and browsers.
- Outcomes that are easy to watch but require forward reasoning.
- No timer, lives, advertising or virtual currency.
- Colour-independent note symbols for accessibility.
- Handcrafted progression plus randomly generated solvable puzzles.

## Site files

- `index.html` — page structure and metadata
- `assets/styles.css` — layout and visual design
- `assets/game.js` — puzzle generation, game state and audio
- `assets/murmur-mark.svg` — browser icon

## Performance changes in v2

- Removed continuous animation from every creature.
- Removed large backdrop-blur effects, which are particularly costly in Safari.
- Reused board elements instead of destroying and recreating every cell on each beat.
- Reduced celebration particles.
- Paused animation and audio when the tab is hidden.
- Added CSS containment around the puzzle board.

## Running locally

Open `index.html` in a browser. Keep the `assets` folder next to it.

For a local web-server preview, open Terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publishing

Upload the contents of this folder to the web root of any ordinary static host. `index.html` must remain alongside the `assets` folder.


## V3 Safari layout fix

- Defines an explicit equal-height grid row for every board row.
- Forces each creature button to fill its grid cell.
- Removes transforms from creature hover, listening preview and beat feedback.
- Uses a lightweight outline and opacity pulse instead, avoiding intermittent Safari layer distortion.
- Retains the low-CPU site structure introduced in V2.
