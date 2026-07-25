    "use strict";

    const NOTES = [
      { name: "low", glyph: "●", frequency: 220 },
      { name: "warm", glyph: "▲", frequency: 277.18 },
      { name: "clear", glyph: "◆", frequency: 329.63 },
      { name: "high", glyph: "✦", frequency: 415.30 }
    ];

    const DIRS = {
      N: { dr: -1, dc: 0, glyph: "↑" },
      E: { dr: 0, dc: 1, glyph: "→" },
      S: { dr: 1, dc: 0, glyph: "↓" },
      W: { dr: 0, dc: -1, glyph: "←" },
      H: { dr: 0, dc: 0, glyph: "•" }
    };

    const levelSpecs = [
      { seed: 12031, size: 3, roots: [4], mutations: 2, title: "First Voice", copy: "One steady soloist sits at the centre. Let its voice travel through every listener.", hint: "Trace the arrows backwards from the ringed soloist." },
      { seed: 66109, size: 3, roots: [0, 8], mutations: 2, title: "Two Corners", copy: "Two voices share the room. Preserve both sides of the final chorus.", hint: "A listener only needs a route to the correct soloist, not necessarily a direct one." },
      { seed: 43187, size: 4, roots: [4, 11], mutations: 3, title: "Crossed Whispers", copy: "Two murmurs cross the middle. Repair the broken routes before they overwrite one another.", hint: "Compare the target colours with the nearest soloist." },
      { seed: 95021, size: 4, roots: [0, 3, 12, 15], mutations: 4, title: "Four Rooms", copy: "Four corner voices divide the gathering into small families.", hint: "Look for a wrong turn near a boundary between colours." },
      { seed: 77173, size: 4, roots: [5, 10, 15], mutations: 4, title: "Roundelay", copy: "Three soloists create a staggered pattern. Some voices travel farther than they first appear.", hint: "Follow each arrow chain all the way, not just one step." },
      { seed: 28411, size: 5, roots: [2, 20, 24], mutations: 5, title: "Long Murmur", copy: "A larger gathering needs several beats for a whisper to reach the edge.", hint: "The most distant listeners depend on every link in their chain." },
      { seed: 88237, size: 5, roots: [0, 12, 24], mutations: 5, title: "Diagonal Choir", copy: "Three voices spread diagonally across the group. Untangle the competing paths.", hint: "The central soloist should not swallow both corners." },
      { seed: 51647, size: 5, roots: [0, 4, 20, 24], mutations: 6, title: "Full Chorus", copy: "Four voices, six redirections and one final patterned chorus.", hint: "Work from the target regions towards their corner soloists." }
    ];

    const els = {
      board: document.getElementById("board"),
      targetGrid: document.getElementById("targetGrid"),
      levelSelect: document.getElementById("levelSelect"),
      randomButton: document.getElementById("randomButton"),
      levelEyebrow: document.getElementById("levelEyebrow"),
      levelTitle: document.getElementById("levelTitle"),
      levelCopy: document.getElementById("levelCopy"),
      gridStat: document.getElementById("gridStat"),
      beatStat: document.getElementById("beatStat"),
      sourceStat: document.getElementById("sourceStat"),
      budgetStat: document.getElementById("budgetStat"),
      redirectLabel: document.getElementById("redirectLabel"),
      meterPips: document.getElementById("meterPips"),
      status: document.getElementById("status"),
      beatTrack: document.getElementById("beatTrack"),
      beatLabel: document.getElementById("beatLabel"),
      undoButton: document.getElementById("undoButton"),
      resetButton: document.getElementById("resetButton"),
      runButton: document.getElementById("runButton"),
      soundButton: document.getElementById("soundButton"),
      helpButton: document.getElementById("helpButton"),
      helpModal: document.getElementById("helpModal"),
      closeHelpButton: document.getElementById("closeHelpButton"),
      celebration: document.getElementById("celebration")
    };

    const game = {
      puzzle: null,
      levelIndex: 0,
      isRandom: false,
      dirs: [],
      states: [],
      history: [],
      running: false,
      simulated: false,
      solved: false,
      soundOn: true,
      audioContext: null,
      selectedIndex: null
    };

    function mulberry32(seed) {
      return function rand() {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    function shuffle(array, rand) {
      const copy = [...array];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function indexToRC(index, size) {
      return { r: Math.floor(index / size), c: index % size };
    }

    function rcToIndex(r, c, size) {
      return r * size + c;
    }

    function validDirs(index, size) {
      const { r, c } = indexToRC(index, size);
      const result = [];
      if (r > 0) result.push("N");
      if (c < size - 1) result.push("E");
      if (r < size - 1) result.push("S");
      if (c > 0) result.push("W");
      return result;
    }

    function neighbourIndex(index, dir, size) {
      if (dir === "H") return index;
      const { r, c } = indexToRC(index, size);
      const d = DIRS[dir];
      return rcToIndex(r + d.dr, c + d.dc, size);
    }

    function directionBetween(fromIndex, toIndex, size) {
      if (fromIndex === toIndex) return "H";
      const a = indexToRC(fromIndex, size);
      const b = indexToRC(toIndex, size);
      if (b.r === a.r - 1 && b.c === a.c) return "N";
      if (b.r === a.r + 1 && b.c === a.c) return "S";
      if (b.c === a.c - 1 && b.r === a.r) return "W";
      if (b.c === a.c + 1 && b.r === a.r) return "E";
      throw new Error("Cells are not adjacent");
    }

    function simulate(states, dirs, steps, size) {
      let result = [...states];
      for (let step = 0; step < steps; step++) {
        result = result.map((_, index) => result[neighbourIndex(index, dirs[index], size)]);
      }
      return result;
    }

    function arraysEqual(a, b) {
      return a.length === b.length && a.every((value, index) => value === b[index]);
    }

    function pathDepth(index, dirs, size) {
      let current = index;
      const seen = new Set();
      let depth = 0;
      while (dirs[current] !== "H" && depth < size * size + 2) {
        if (seen.has(current)) return size * size;
        seen.add(current);
        current = neighbourIndex(current, dirs[current], size);
        depth++;
      }
      return depth;
    }

    function generatePuzzle(spec) {
      const rand = mulberry32(spec.seed);
      const size = spec.size;
      const count = size * size;
      const roots = [...spec.roots];
      const rootSet = new Set(roots);
      const rootNote = new Map();
      roots.forEach((root, i) => rootNote.set(root, i % NOTES.length));

      const assignedRoot = new Array(count).fill(null);
      const parent = new Array(count).fill(null);
      const solutionDirs = new Array(count);

      // Build a randomised multi-source breadth-first forest. Every cell is
      // attached to exactly one neighbouring parent, and every parent chain
      // terminates at a soloist. This guarantees a cycle-free known solution.
      const queue = shuffle(roots, rand);
      for (const root of roots) {
        assignedRoot[root] = root;
        parent[root] = root;
        solutionDirs[root] = "H";
      }

      let cursor = 0;
      while (cursor < queue.length) {
        const current = queue[cursor++];
        const neighbours = shuffle(
          validDirs(current, size).map(dir => neighbourIndex(current, dir, size)),
          rand
        );
        for (const neighbour of neighbours) {
          if (assignedRoot[neighbour] !== null) continue;
          assignedRoot[neighbour] = assignedRoot[current];
          parent[neighbour] = current;
          queue.push(neighbour);
        }
      }

      for (let index = 0; index < count; index++) {
        if (rootSet.has(index)) continue;
        solutionDirs[index] = directionBetween(index, parent[index], size);
      }

      const initialNotes = Array.from({ length: count }, () => Math.floor(rand() * NOTES.length));
      roots.forEach(root => { initialNotes[root] = rootNote.get(root); });

      const maxDepth = Math.max(...solutionDirs.map((_, index) => pathDepth(index, solutionDirs, size)));
      const beats = Math.max(1, maxDepth);
      const target = simulate(initialNotes, solutionDirs, beats, size);
      const initialDirs = [...solutionDirs];

      const mutable = shuffle(
        Array.from({ length: count }, (_, i) => i).filter(index => !rootSet.has(index)),
        rand
      );
      const mutationIndices = [];

      for (const index of mutable) {
        if (mutationIndices.length >= spec.mutations) break;
        const alternatives = shuffle(validDirs(index, size).filter(dir => dir !== solutionDirs[index]), rand);
        for (const alternative of alternatives) {
          const before = initialDirs[index];
          initialDirs[index] = alternative;
          const result = simulate(initialNotes, initialDirs, beats, size);
          const createsDifference = !arraysEqual(result, target);
          const duplicateMutation = mutationIndices.includes(index);
          if (createsDifference && !duplicateMutation) {
            mutationIndices.push(index);
            break;
          }
          initialDirs[index] = before;
        }
      }

      // Extremely small or unlucky configurations can fail to produce enough meaningful mutations.
      // Fill any remaining slots with ordinary wrong directions; the known solution still fits the budget.
      for (const index of mutable) {
        if (mutationIndices.length >= spec.mutations) break;
        if (mutationIndices.includes(index)) continue;
        const alternatives = validDirs(index, size).filter(dir => dir !== solutionDirs[index]);
        if (!alternatives.length) continue;
        initialDirs[index] = alternatives[Math.floor(rand() * alternatives.length)];
        mutationIndices.push(index);
      }

      const actualBudget = mutationIndices.length;
      const finalOpeningResult = simulate(initialNotes, initialDirs, beats, size);
      if (arraysEqual(finalOpeningResult, target) && actualBudget > 0) {
        // Force the first mutation to listen to a differently coloured neighbour where possible.
        const index = mutationIndices[0];
        const options = validDirs(index, size).filter(dir => {
          const neighbour = neighbourIndex(index, dir, size);
          return dir !== solutionDirs[index] && initialNotes[neighbour] !== target[index];
        });
        if (options.length) initialDirs[index] = options[0];
      }

      return {
        id: spec.id || `level-${spec.seed}`,
        seed: spec.seed,
        size,
        roots,
        rootSet,
        initialNotes,
        initialDirs,
        solutionDirs,
        target,
        beats,
        budget: actualBudget,
        title: spec.title,
        copy: spec.copy,
        hint: spec.hint,
        isRandom: Boolean(spec.isRandom)
      };
    }

    function countRedirects() {
      return game.dirs.reduce((count, dir, index) => count + (dir !== game.puzzle.initialDirs[index] ? 1 : 0), 0);
    }


    function safeStorageGet(key) {
      try { return window.localStorage.getItem(key); }
      catch { return null; }
    }

    function safeStorageSet(key, value) {
      try { window.localStorage.setItem(key, value); }
      catch { /* Progress saving is optional when a browser blocks file storage. */ }
    }

    function completedLevels() {
      try {
        return new Set(JSON.parse(safeStorageGet("murmur-v1-completed") || "[]"));
      } catch {
        return new Set();
      }
    }

    function saveCompleted(id) {
      const completed = completedLevels();
      completed.add(id);
      safeStorageSet("murmur-v1-completed", JSON.stringify([...completed]));
      populateLevelSelect();
    }

    function populateLevelSelect() {
      const completed = completedLevels();
      els.levelSelect.innerHTML = "";
      levelSpecs.forEach((spec, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = `${completed.has(`level-${spec.seed}`) ? "✓ " : ""}${index + 1}. ${spec.title}`;
        els.levelSelect.appendChild(option);
      });
      if (game.isRandom) {
        const option = document.createElement("option");
        option.value = "random";
        option.textContent = "Random puzzle";
        option.selected = true;
        els.levelSelect.appendChild(option);
      } else {
        els.levelSelect.value = String(game.levelIndex);
      }
    }

    function loadLevel(index) {
      game.levelIndex = Math.max(0, Math.min(levelSpecs.length - 1, index));
      game.isRandom = false;
      const spec = { ...levelSpecs[game.levelIndex], id: `level-${levelSpecs[game.levelIndex].seed}` };
      setPuzzle(generatePuzzle(spec));
    }

    function loadRandomPuzzle() {
      const seed = Math.floor(Math.random() * 900000000) + 100000000;
      const size = 3 + Math.floor(Math.random() * 3);
      const all = Array.from({ length: size * size }, (_, i) => i);
      const cornerPool = [0, size - 1, size * (size - 1), size * size - 1, Math.floor(size * size / 2)];
      const rootCount = size === 3 ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3);
      const roots = shuffle(cornerPool, mulberry32(seed)).slice(0, rootCount);
      const mutations = Math.min(size + 1, Math.max(2, rootCount + Math.floor(size / 2)));
      game.isRandom = true;
      const puzzle = generatePuzzle({
        id: `random-${seed}`,
        seed,
        size,
        roots,
        mutations,
        title: "Fresh Murmur",
        copy: "A newly generated chorus. Every random puzzle is built from a known solvable listening pattern.",
        hint: "Work backwards from each ringed soloist and compare the final target regions.",
        isRandom: true
      });
      setPuzzle(puzzle);
    }

    function setPuzzle(puzzle) {
      game.puzzle = puzzle;
      game.dirs = [...puzzle.initialDirs];
      game.states = [...puzzle.initialNotes];
      game.history = [];
      game.running = false;
      game.simulated = false;
      game.solved = false;
      game.selectedIndex = null;
      populateLevelSelect();
      renderAll();
      setStatus("Tap a creature to turn its listening arrow.");
    }

    function renderAll() {
      renderInfo();
      renderTarget();
      renderBeatTrack(0);
      renderBoard();
      updateControls();
    }

    function renderInfo() {
      const puzzle = game.puzzle;
      els.levelEyebrow.textContent = game.isRandom ? `Seed ${puzzle.seed}` : `Level ${game.levelIndex + 1} of ${levelSpecs.length}`;
      els.levelTitle.textContent = puzzle.title;
      els.levelCopy.textContent = puzzle.copy;
      els.gridStat.textContent = `${puzzle.size}×${puzzle.size}`;
      els.beatStat.textContent = puzzle.beats;
      els.sourceStat.textContent = puzzle.roots.length;
      els.budgetStat.textContent = puzzle.budget;
      els.levelSelect.value = game.isRandom ? "random" : String(game.levelIndex);
      renderMeter();
    }

    function renderTarget() {
      const puzzle = game.puzzle;
      els.targetGrid.style.gridTemplateColumns = `repeat(${puzzle.size}, 1fr)`;
      els.targetGrid.innerHTML = "";
      puzzle.target.forEach(note => {
        const cell = document.createElement("div");
        cell.className = `target-cell note-${note}`;
        cell.textContent = NOTES[note].glyph;
        els.targetGrid.appendChild(cell);
      });
    }

    function renderMeter(over = false) {
      const used = countRedirects();
      els.redirectLabel.textContent = `${used} of ${game.puzzle.budget}`;
      els.meterPips.innerHTML = "";
      for (let i = 0; i < game.puzzle.budget; i++) {
        const pip = document.createElement("span");
        pip.className = "meter-pip";
        if (i < used) pip.classList.add("used");
        if (over && i === game.puzzle.budget - 1) pip.classList.add("over");
        els.meterPips.appendChild(pip);
      }
    }

    function renderBeatTrack(activeBeat) {
      els.beatTrack.innerHTML = "";
      for (let i = 1; i <= game.puzzle.beats; i++) {
        const dot = document.createElement("span");
        dot.className = "beat-dot";
        if (i < activeBeat) dot.classList.add("done");
        if (i === activeBeat) dot.classList.add("active");
        els.beatTrack.appendChild(dot);
      }
      els.beatLabel.textContent = activeBeat > game.puzzle.beats
        ? "Murmur complete"
        : activeBeat
          ? `Beat ${activeBeat} of ${game.puzzle.beats}`
          : "Ready to murmur";
    }

    function creatureAria(index) {
      const note = NOTES[game.states[index]].name;
      if (game.puzzle.rootSet.has(index)) return `Soloist, ${note} voice`;
      const direction = game.dirs[index];
      const names = { N: "north", E: "east", S: "south", W: "west" };
      return `${note} voice, listening ${names[direction]}`;
    }

    function buildBoard() {
      const puzzle = game.puzzle;
      els.board.innerHTML = "";
      els.board.dataset.puzzleId = puzzle.id;
      els.board.style.gridTemplateColumns = `repeat(${puzzle.size}, minmax(0, 1fr))`;
      els.board.style.gridTemplateRows = `repeat(${puzzle.size}, minmax(0, 1fr))`;

      game.states.forEach((_, index) => {
        const isSource = puzzle.rootSet.has(index);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "creature";
        button.dataset.index = String(index);

        const core = document.createElement("span");
        core.className = "creature-core";

        const face = document.createElement("span");
        face.className = "face";
        face.innerHTML = '<span class="eyes"><span class="eye"></span><span class="eye"></span></span><span class="note-glyph"></span>';
        button.append(core, face);

        if (isSource) {
          const mark = document.createElement("span");
          mark.className = "source-mark";
          mark.textContent = "◉";
          mark.setAttribute("aria-hidden", "true");
          button.appendChild(mark);
        } else {
          const listener = document.createElement("span");
          listener.className = "listener";
          listener.setAttribute("aria-hidden", "true");
          button.appendChild(listener);
        }

        button.addEventListener("click", () => rotateListener(index));
        button.addEventListener("pointerenter", () => previewListener(index, true));
        button.addEventListener("pointerleave", () => previewListener(index, false));
        button.addEventListener("focus", () => previewListener(index, true));
        button.addEventListener("blur", () => previewListener(index, false));
        els.board.appendChild(button);
      });
    }

    function renderBoard(changedIndices = []) {
      const puzzle = game.puzzle;
      const previousFocus = document.activeElement?.dataset?.index;
      if (els.board.dataset.puzzleId !== puzzle.id || els.board.children.length !== game.states.length) {
        buildBoard();
      }

      const changedSet = new Set(changedIndices);
      game.states.forEach((note, index) => {
        const isSource = puzzle.rootSet.has(index);
        const redirected = game.dirs[index] !== puzzle.initialDirs[index];
        const button = els.board.children[index];
        button.className = `creature note-${note}${isSource ? " source" : ""}${redirected ? " changed" : ""}${changedSet.has(index) ? " heard" : ""}`;
        button.disabled = game.running || isSource;
        button.setAttribute("aria-label", creatureAria(index));
        button.title = isSource ? "Soloist: keeps its own voice" : "Tap to turn this listening arrow";
        button.querySelector(".note-glyph").textContent = NOTES[note].glyph;

        if (!isSource) {
          const dir = game.dirs[index];
          const listener = button.querySelector(".listener");
          listener.className = `listener dir-${dir}`;
          listener.textContent = DIRS[dir].glyph;
        }
      });

      if (previousFocus !== undefined) {
        els.board.querySelector(`[data-index="${previousFocus}"]`)?.focus({ preventScroll: true });
      }
    }

    function previewListener(index, on) {
      if (game.running || game.puzzle.rootSet.has(index)) return;
      const source = els.board.querySelector(`[data-index="${index}"]`);
      const neighbour = neighbourIndex(index, game.dirs[index], game.puzzle.size);
      const target = els.board.querySelector(`[data-index="${neighbour}"]`);
      source?.classList.toggle("listening", on);
      target?.classList.toggle("listening", on);
    }

    function rotateListener(index) {
      if (game.running || game.puzzle.rootSet.has(index)) return;
      if (game.simulated) {
        game.states = [...game.puzzle.initialNotes];
        game.simulated = false;
        game.solved = false;
        renderBeatTrack(0);
        els.runButton.textContent = "Run murmur";
        els.runButton.classList.remove("success-action");
      }

      const options = validDirs(index, game.puzzle.size);
      const previous = game.dirs[index];
      const next = options[(options.indexOf(previous) + 1) % options.length];
      const wasChanged = previous !== game.puzzle.initialDirs[index];
      const willBeChanged = next !== game.puzzle.initialDirs[index];
      const used = countRedirects();

      if (!wasChanged && willBeChanged && used >= game.puzzle.budget) {
        const creature = els.board.querySelector(`[data-index="${index}"]`);
        creature?.classList.remove("shake");
        void creature?.offsetWidth;
        creature?.classList.add("shake");
        renderMeter(true);
        setStatus(`Only ${game.puzzle.budget} listeners may be redirected. Undo one first.`, "fail");
        return;
      }

      game.dirs[index] = next;
      game.history.push({ index, previous, next });
      renderBoard();
      renderMeter();
      setStatus(`${countRedirects()} redirect${countRedirects() === 1 ? "" : "s"} set. Run the murmur when ready.`);
      updateControls();
    }

    function undo() {
      if (game.running || game.history.length === 0) return;
      if (game.simulated) {
        game.states = [...game.puzzle.initialNotes];
        game.simulated = false;
        game.solved = false;
        renderBeatTrack(0);
      }
      const action = game.history.pop();
      game.dirs[action.index] = action.previous;
      renderBoard();
      renderMeter();
      setStatus(game.history.length ? "Last redirect undone." : "Back at the opening arrangement.");
      updateControls();
    }

    function resetPuzzle() {
      if (game.running) return;
      game.dirs = [...game.puzzle.initialDirs];
      game.states = [...game.puzzle.initialNotes];
      game.history = [];
      game.simulated = false;
      game.solved = false;
      renderBeatTrack(0);
      renderBoard();
      renderMeter();
      els.runButton.textContent = "Run murmur";
      els.runButton.classList.remove("success-action");
      setStatus("Puzzle reset. Tap a creature to redirect it.");
      updateControls();
    }

    function setStatus(message, type = "") {
      els.status.textContent = message;
      els.status.className = `status${type ? ` ${type}` : ""}`;
    }

    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function runMurmur() {
      if (game.running) return;
      if (game.solved) {
        if (!game.isRandom && game.levelIndex < levelSpecs.length - 1) loadLevel(game.levelIndex + 1);
        else loadRandomPuzzle();
        return;
      }

      game.running = true;
      game.simulated = true;
      game.states = [...game.puzzle.initialNotes];
      renderBoard();
      updateControls();
      setStatus("Listen closely. Every voice changes at the same moment.");
      await sleep(300);

      for (let beat = 1; beat <= game.puzzle.beats; beat++) {
        renderBeatTrack(beat);
        const oldStates = [...game.states];
        const nextStates = oldStates.map((_, index) => oldStates[neighbourIndex(index, game.dirs[index], game.puzzle.size)]);
        const changedIndices = nextStates.map((state, index) => state !== oldStates[index] ? index : -1).filter(index => index >= 0);
        game.states = nextStates;
        renderBoard(changedIndices);
        playChord(nextStates);
        await sleep(560);
      }

      game.running = false;
      const solved = arraysEqual(game.states, game.puzzle.target);
      game.solved = solved;
      renderBeatTrack(game.puzzle.beats + 1);
      renderBoard();

      if (solved) {
        if (!game.isRandom) saveCompleted(game.puzzle.id);
        setStatus("The chorus has settled into place.", "success");
        els.runButton.textContent = (!game.isRandom && game.levelIndex < levelSpecs.length - 1) ? "Next murmur" : "New puzzle";
        els.runButton.classList.add("success-action");
        celebrate();
        playSuccess();
      } else {
        const correct = game.states.filter((note, index) => note === game.puzzle.target[index]).length;
        setStatus(`${correct} of ${game.states.length} voices match. Tap a creature to revise the opening arrows.`, "fail");
        els.runButton.textContent = "Run again";
        els.runButton.classList.remove("success-action");
      }
      updateControls();
    }

    function updateControls() {
      els.undoButton.disabled = game.running || game.history.length === 0;
      els.resetButton.disabled = game.running;
      els.runButton.disabled = game.running;
      els.levelSelect.disabled = game.running;
      els.randomButton.disabled = game.running;
    }

    function ensureAudio() {
      if (!game.soundOn) return null;
      if (!game.audioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        game.audioContext = new AudioContext();
      }
      if (game.audioContext.state === "suspended") game.audioContext.resume();
      return game.audioContext;
    }

    function playTone(frequency, startOffset = 0, duration = 0.18, volume = 0.025) {
      const ctx = ensureAudio();
      if (!ctx) return;
      const start = ctx.currentTime + startOffset;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.03);
    }

    function playChord(states) {
      if (!game.soundOn) return;
      const counts = states.reduce((acc, note) => {
        acc[note] = (acc[note] || 0) + 1;
        return acc;
      }, {});
      Object.keys(counts).forEach((key, index) => {
        const note = Number(key);
        const weight = Math.min(1, counts[note] / states.length + 0.2);
        playTone(NOTES[note].frequency, index * 0.018, 0.17, 0.018 * weight);
      });
    }

    function playSuccess() {
      if (!game.soundOn) return;
      [0, 2, 3].forEach((note, i) => playTone(NOTES[note].frequency * (i === 2 ? 2 : 1), i * 0.11, 0.3, 0.027));
    }

    function celebrate() {
      els.celebration.innerHTML = "";
      const colours = ["var(--note-0)", "var(--note-1)", "var(--note-2)", "var(--note-3)"];
      for (let i = 0; i < 14; i++) {
        const petal = document.createElement("span");
        petal.className = "petal";
        petal.style.left = `${Math.random() * 100}%`;
        petal.style.top = `${-5 - Math.random() * 20}%`;
        petal.style.setProperty("--petal-colour", colours[i % colours.length]);
        petal.style.animationDelay = `${Math.random() * 260}ms`;
        petal.style.animationDuration = `${950 + Math.random() * 650}ms`;
        els.celebration.appendChild(petal);
      }
      setTimeout(() => { els.celebration.innerHTML = ""; }, 1900);
    }

    function toggleSound() {
      game.soundOn = !game.soundOn;
      els.soundButton.textContent = game.soundOn ? "♪" : "×";
      els.soundButton.setAttribute("aria-label", game.soundOn ? "Turn sound off" : "Turn sound on");
      if (game.soundOn) playTone(NOTES[2].frequency, 0, 0.12, 0.02);
    }

    function openHelp() {
      els.helpModal.hidden = false;
      requestAnimationFrame(() => els.closeHelpButton.focus());
    }

    function closeHelp() {
      els.helpModal.hidden = true;
      els.helpButton.focus();
      safeStorageSet("murmur-v1-seen-help", "yes");
    }

    els.levelSelect.addEventListener("change", event => {
      if (event.target.value === "random") return;
      loadLevel(Number(event.target.value));
    });
    els.randomButton.addEventListener("click", loadRandomPuzzle);
    els.undoButton.addEventListener("click", undo);
    els.resetButton.addEventListener("click", resetPuzzle);
    els.runButton.addEventListener("click", runMurmur);
    els.soundButton.addEventListener("click", toggleSound);
    els.helpButton.addEventListener("click", openHelp);
    els.closeHelpButton.addEventListener("click", closeHelp);
    els.helpModal.addEventListener("click", event => {
      if (event.target === els.helpModal) closeHelp();
    });
    document.addEventListener("visibilitychange", () => {
      document.querySelector(".app")?.classList.toggle("paused", document.hidden);
      if (document.hidden && game.audioContext?.state === "running") game.audioContext.suspend();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !els.helpModal.hidden) closeHelp();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
      }
      if (event.key === "Enter" && els.helpModal.hidden && document.activeElement?.tagName !== "BUTTON") runMurmur();
    });

    loadLevel(0);
    if (!safeStorageGet("murmur-v1-seen-help")) openHelp();
