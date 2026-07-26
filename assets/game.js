    "use strict";

    const APP_VERSION = "6.0";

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

    const TUTORIAL_COUNT = 3;

    const levelSpecs = [
      {
        id: "tutorial-1",
        tutorialStep: 1,
        preset: true,
        size: 2,
        roots: [0],
        initialNotes: [0, 1, 2, 3],
        solutionDirs: ["H", "W", "N", "W"],
        initialDirs: ["H", "W", "N", "N"],
        beats: 1,
        editableIndices: [3],
        title: "Follow the Arrow",
        copy: "An arrow means: copy the neighbour it points towards when the beat sounds.",
        task: "Tap the glowing listener once so its arrow points left. Then press Start murmur.",
        startMessage: "Step 1: tap the glowing listener in the lower-right corner.",
        hint: "Its target is a green diamond, so it should listen to the green diamond on its left."
      },
      {
        id: "tutorial-2",
        tutorialStep: 2,
        preset: true,
        size: 3,
        roots: [4],
        initialNotes: [1, 2, 3, 0, 0, 1, 2, 3, 1],
        solutionDirs: ["E", "S", "W", "E", "H", "W", "N", "N", "N"],
        initialDirs: ["E", "E", "W", "E", "H", "W", "N", "N", "N"],
        beats: 2,
        editableIndices: [1],
        title: "Pass It On",
        copy: "Voices can travel through a chain. Everyone copies at the same time on each beat.",
        task: "Turn the glowing arrow down towards the ringed soloist, then start the two-beat murmur.",
        startMessage: "Step 2: point the glowing listener down towards the soloist.",
        hint: "The top-middle listener should point down. Its neighbours will pass that voice onwards on beat two."
      },
      {
        id: "tutorial-3",
        tutorialStep: 3,
        preset: true,
        size: 3,
        roots: [0, 8],
        initialNotes: [0, 1, 2, 3, 1, 2, 3, 2, 3],
        solutionDirs: ["H", "W", "W", "N", "W", "S", "N", "E", "H"],
        initialDirs: ["H", "W", "W", "N", "S", "N", "N", "E", "H"],
        beats: 2,
        editableIndices: [4, 5],
        title: "Two Voices",
        copy: "Two soloists now share the board. Each listener must eventually lead to the right one.",
        task: "Turn both glowing listeners once: the middle one left, and the middle-right one down. Then start the murmur.",
        startMessage: "Step 3: redirect the two glowing listeners towards the correct soloists.",
        hint: "The centre belongs to the red circle on the left. The listener beside it belongs to the purple star below."
      },
      { seed: 12031, size: 3, roots: [4], mutations: 2, title: "First Voice", copy: "One steady soloist sits at the centre. Let its voice travel through every listener.", hint: "Trace the arrows backwards from the ringed soloist." },
      { seed: 66109, size: 3, roots: [0, 8], mutations: 2, title: "Two Corners", copy: "Two voices share the room. Preserve both sides of the final chorus.", hint: "A listener only needs a route to the correct soloist, not necessarily a direct one." },
      { seed: 43187, size: 4, roots: [4, 11], mutations: 3, title: "Crossed Whispers", copy: "Two murmurs cross the middle. Repair the broken routes before they overwrite one another.", hint: "Compare the target colours with the nearest soloist." },
      { seed: 95021, size: 4, roots: [0, 3, 12, 15], mutations: 4, title: "Four Rooms", copy: "Four corner voices divide the gathering into small families.", hint: "Look for a wrong turn near a boundary between colours." },
      { seed: 77173, size: 4, roots: [5, 10, 15], mutations: 4, title: "Roundelay", copy: "Three soloists create a staggered pattern. Some voices travel farther than they first appear.", hint: "Follow each arrow chain all the way, not just one step." },
      { seed: 28411, size: 5, roots: [2, 20, 24], mutations: 5, title: "Long Murmur", copy: "A larger gathering needs several beats for a whisper to reach the edge.", hint: "The most distant listeners depend on every link in their chain." },
      { seed: 88237, size: 5, roots: [0, 12, 24], mutations: 5, title: "Diagonal Choir", copy: "Three voices spread diagonally across the group. Untangle the competing paths.", hint: "The central soloist should not swallow both corners." },
      { seed: 51647, size: 5, roots: [0, 4, 20, 24], mutations: 6, title: "Full Chorus", copy: "Four voices, six redirections and one final patterned chorus.", hint: "Work from the target regions towards their corner soloists." },
      { seed: 64213, size: 5, roots: [2, 10, 24], mutations: 6, title: "Whispered Steps", copy: "Three voices climb through a set of offset paths. The shortest-looking route is not always the right one.", hint: "Start with the outermost target cells and trace each route inward." },
      { seed: 90557, size: 5, roots: [0, 4, 12, 20], mutations: 7, title: "Lantern Choir", copy: "Four steady lights cast overlapping pools of sound across the gathering.", hint: "Separate the target into four regions before changing any arrows." },
      { seed: 33791, size: 5, roots: [1, 18, 23], mutations: 7, title: "Braided Voices", copy: "Three long murmurs weave around one another. Repair the braid without breaking a working strand.", hint: "A correct chain may pass close to the wrong soloist without joining it." },
      { seed: 71843, size: 6, roots: [0, 5, 30, 35], mutations: 8, title: "Echo Chamber", copy: "A larger room and four corner soloists create a broad, resonant pattern.", hint: "Secure the four corners first, then inspect the crossings near the centre." },
      { seed: 49327, size: 6, roots: [5, 16, 30], mutations: 8, title: "Turning Tide", copy: "Three voices sweep across the board in uneven waves, changing direction more than once.", hint: "Look for listeners that send a whole downstream region towards the wrong colour." },
      { seed: 86419, size: 6, roots: [2, 15, 20, 33], mutations: 9, title: "Counterpoint", copy: "Four independent lines answer one another. Each redirection alters more than the cell beneath it.", hint: "Prefer arrows high in a chain: one correction can restore several later voices." },
      { seed: 25163, size: 6, roots: [0, 17, 31], mutations: 9, title: "Secret Passage", copy: "Some voices reach their destination by paths hidden behind neighbouring colour regions.", hint: "Do not assume adjacent matching colours belong to the same soloist." },
      { seed: 97631, size: 6, roots: [1, 11, 24, 34], mutations: 10, title: "The Long Reply", copy: "A question begins in one corner and is answered several beats later across the room.", hint: "Check the deepest chains first; one wrong turn there may only appear on the final beat." },
      { seed: 58271, size: 6, roots: [4, 13, 22, 35], mutations: 10, title: "Tangled Refrain", copy: "A familiar refrain returns in four colours, but its routes have become tightly knotted.", hint: "Mark out each soloist's final territory mentally, then repair its boundary arrows." },
      { seed: 41983, size: 6, roots: [0, 19, 32], mutations: 11, title: "Deep Listening", copy: "Three distant soloists depend on long chains and careful timing. Small mistakes travel far.", hint: "Work backwards from cells that are still wrong after the last beat." },
      { seed: 73529, size: 6, roots: [3, 12, 23, 31], mutations: 11, title: "Many Paths", copy: "Four voices take several plausible routes. Only one set settles into the exact chorus.", hint: "When two routes seem possible, compare how many beats remain to reach the target." },
      { seed: 12947, size: 6, roots: [2, 18, 29, 33], mutations: 12, title: "Grand Murmur", copy: "The full gathering sings at once: four soloists, long propagation chains and twelve precise redirections.", hint: "Solve one target region completely at a time, and use Undo rather than disturbing finished routes." }
    ];

    const els = {
      board: document.getElementById("board"),
      targetGrid: document.getElementById("targetGrid"),
      levelSelect: document.getElementById("levelSelect"),
      randomButton: document.getElementById("randomButton"),
      levelEyebrow: document.getElementById("levelEyebrow"),
      levelTitle: document.getElementById("levelTitle"),
      levelCopy: document.getElementById("levelCopy"),
      taskText: document.getElementById("taskText"),
      mobileTask: document.getElementById("mobileTask"),
      hintButton: document.getElementById("hintButton"),
      hintText: document.getElementById("hintText"),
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
      celebration: document.getElementById("celebration"),
      versionLabel: document.getElementById("versionLabel")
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
      audioBus: null,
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

    function buildPresetPuzzle(spec) {
      const rootSet = new Set(spec.roots);
      const target = simulate(spec.initialNotes, spec.solutionDirs, spec.beats, spec.size);
      const budget = spec.initialDirs.reduce((count, dir, index) => count + (dir !== spec.solutionDirs[index] ? 1 : 0), 0);
      return {
        id: spec.id,
        seed: spec.id,
        size: spec.size,
        roots: [...spec.roots],
        rootSet,
        initialNotes: [...spec.initialNotes],
        initialDirs: [...spec.initialDirs],
        solutionDirs: [...spec.solutionDirs],
        target,
        beats: spec.beats,
        budget,
        title: spec.title,
        copy: spec.copy,
        task: spec.task,
        startMessage: spec.startMessage,
        hint: spec.hint,
        tutorialStep: spec.tutorialStep,
        editableSet: new Set(spec.editableIndices || []),
        isRandom: false
      };
    }

    function levelSpecId(spec) {
      return spec.id || `level-${spec.seed}`;
    }

    function createPuzzle(spec) {
      return spec.preset ? buildPresetPuzzle(spec) : generatePuzzle(spec);
    }

    function isEditable(index) {
      if (game.puzzle.rootSet.has(index)) return false;
      if (!game.puzzle.editableSet) return true;
      return game.puzzle.editableSet.has(index);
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
        const label = spec.tutorialStep
          ? `Tutorial ${spec.tutorialStep}: ${spec.title}`
          : `Puzzle ${index - TUTORIAL_COUNT + 1}: ${spec.title}`;
        option.textContent = `${completed.has(levelSpecId(spec)) ? "✓ " : ""}${label}`;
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
      const baseSpec = levelSpecs[game.levelIndex];
      const spec = { ...baseSpec, id: levelSpecId(baseSpec) };
      setPuzzle(createPuzzle(spec));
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
      setStatus(puzzle.startMessage || "Turn only the arrows you need, then start the murmur.");
      setRunButtonLabel();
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
      els.levelEyebrow.textContent = game.isRandom
        ? `Seed ${puzzle.seed}`
        : puzzle.tutorialStep
          ? `Tutorial ${puzzle.tutorialStep} of ${TUTORIAL_COUNT}`
          : `Puzzle ${game.levelIndex - TUTORIAL_COUNT + 1} of ${levelSpecs.length - TUTORIAL_COUNT}`;
      els.levelTitle.textContent = puzzle.title;
      els.levelCopy.textContent = puzzle.copy;
      const task = puzzle.task || `Turn no more than ${puzzle.budget} arrow${puzzle.budget === 1 ? "" : "s"}, then press Start murmur. After ${puzzle.beats} beat${puzzle.beats === 1 ? "" : "s"}, make the board match the target chorus.`;
      els.taskText.textContent = task;
      els.mobileTask.textContent = task;
      els.hintText.textContent = puzzle.hint || "Follow each arrow chain backwards from the target region to a ringed soloist.";
      els.hintText.hidden = true;
      els.hintButton.textContent = "Show hint";
      els.hintButton.setAttribute("aria-expanded", "false");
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
          if (puzzle.tutorialStep && puzzle.editableSet?.has(index)) {
            const guide = document.createElement("span");
            guide.className = "guide-mark";
            guide.textContent = "tap";
            guide.setAttribute("aria-hidden", "true");
            button.appendChild(guide);
          }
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
        const editable = isEditable(index);
        button.className = `creature note-${note}${isSource ? " source" : ""}${editable ? " editable" : " locked"}${puzzle.tutorialStep && editable ? " guided" : ""}${redirected ? " changed" : ""}${changedSet.has(index) ? " heard" : ""}`;
        button.disabled = game.running || !editable;
        button.setAttribute("aria-label", creatureAria(index));
        button.title = isSource ? "Soloist: keeps its own voice" : editable ? "Tap to turn this listening arrow" : "Already listening correctly";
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
      if (game.running || !isEditable(index)) return;
      const source = els.board.querySelector(`[data-index="${index}"]`);
      const neighbour = neighbourIndex(index, game.dirs[index], game.puzzle.size);
      const target = els.board.querySelector(`[data-index="${neighbour}"]`);
      source?.classList.toggle("listening", on);
      target?.classList.toggle("listening", on);
    }

    function setRunButtonLabel() {
      if (game.running) {
        els.runButton.textContent = "Murmuring…";
        els.runButton.classList.remove("success-action");
        return;
      }
      if (game.solved) {
        els.runButton.textContent = (!game.isRandom && game.levelIndex < levelSpecs.length - 1) ? "Next puzzle" : "New puzzle";
        els.runButton.classList.add("success-action");
        return;
      }
      els.runButton.textContent = game.simulated ? "Try murmur again" : "Start murmur";
      els.runButton.classList.remove("success-action");
    }

    function rotateListener(index) {
      if (game.running || !isEditable(index)) return;
      if (game.simulated) {
        game.states = [...game.puzzle.initialNotes];
        game.simulated = false;
        game.solved = false;
        renderBeatTrack(0);
        setRunButtonLabel();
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
      const redirects = countRedirects();
      if (game.puzzle.tutorialStep && redirects === game.puzzle.budget) {
        setStatus("Good. Now press Start murmur.", "success");
      } else {
        setStatus(`${redirects} redirect${redirects === 1 ? "" : "s"} set. Press Start murmur when ready.`);
      }
      playTurnCue(game.states[index]);
      setRunButtonLabel();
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
      setRunButtonLabel();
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
      setStatus(game.puzzle.startMessage || "Puzzle reset. Turn only the arrows you need, then press Start murmur.");
      setRunButtonLabel();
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
      setRunButtonLabel();
      if (game.soundOn) ensureAudio();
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
        playMurmur(nextStates, changedIndices, beat);
        await sleep(650);
      }

      game.running = false;
      const solved = arraysEqual(game.states, game.puzzle.target);
      game.solved = solved;
      renderBeatTrack(game.puzzle.beats + 1);
      renderBoard();

      if (solved) {
        if (!game.isRandom) saveCompleted(game.puzzle.id);
        setStatus("The chorus has settled into place.", "success");
        setRunButtonLabel();
        celebrate();
        playSuccess();
      } else {
        const correct = game.states.filter((note, index) => note === game.puzzle.target[index]).length;
        setStatus(game.puzzle.tutorialStep
          ? "Not quite. Reset the tutorial and follow the highlighted instruction once more."
          : `${correct} of ${game.states.length} voices match. Turn an opening arrow and try again.`, "fail");
        setRunButtonLabel();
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
      if (!game.audioBus) game.audioBus = createAudioBus(game.audioContext);
      if (game.audioContext.state === "suspended") game.audioContext.resume();
      return game.audioContext;
    }

    function createAudioBus(ctx) {
      const master = ctx.createGain();
      const compressor = ctx.createDynamicsCompressor();
      const ambienceInput = ctx.createGain();
      const delayA = ctx.createDelay(1);
      const delayB = ctx.createDelay(1);
      const filterA = ctx.createBiquadFilter();
      const filterB = ctx.createBiquadFilter();
      const feedbackA = ctx.createGain();
      const feedbackB = ctx.createGain();
      const wet = ctx.createGain();
      const chorusInput = ctx.createGain();
      const chorusDelay = ctx.createDelay(0.05);
      const chorusDepth = ctx.createGain();
      const chorusLfo = ctx.createOscillator();
      const chorusWet = ctx.createGain();

      master.gain.value = 0.66;
      compressor.threshold.value = -22;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.2;
      compressor.attack.value = 0.012;
      compressor.release.value = 0.28;

      delayA.delayTime.value = 0.185;
      delayB.delayTime.value = 0.31;
      filterA.type = "lowpass";
      filterB.type = "lowpass";
      filterA.frequency.value = 2600;
      filterB.frequency.value = 1900;
      feedbackA.gain.value = 0.13;
      feedbackB.gain.value = 0.09;
      wet.gain.value = 0.19;

      ambienceInput.connect(delayA);
      ambienceInput.connect(delayB);
      delayA.connect(filterA);
      delayB.connect(filterB);
      filterA.connect(feedbackA).connect(delayA);
      filterB.connect(feedbackB).connect(delayB);
      filterA.connect(wet);
      filterB.connect(wet);
      wet.connect(master);

      chorusDelay.delayTime.value = 0.014;
      chorusDepth.gain.value = 0.0025;
      chorusLfo.type = "sine";
      chorusLfo.frequency.value = 0.28;
      chorusLfo.connect(chorusDepth).connect(chorusDelay.delayTime);
      chorusWet.gain.value = 0.12;
      chorusInput.connect(chorusDelay).connect(chorusWet).connect(master);
      chorusLfo.start();

      master.connect(compressor).connect(ctx.destination);

      return { master, ambienceInput, chorusInput };
    }

    function connectMusicalVoice(node, pan = 0, ambience = 0.18, chorus = 0.08) {
      const ctx = ensureAudio();
      if (!ctx || !game.audioBus) return;
      const panner = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
      const ambienceSend = ctx.createGain();
      const chorusSend = ctx.createGain();
      ambienceSend.gain.value = ambience;
      chorusSend.gain.value = chorus;

      if (panner) {
        panner.pan.value = pan;
        node.connect(panner);
        panner.connect(game.audioBus.master);
        panner.connect(ambienceSend).connect(game.audioBus.ambienceInput);
        panner.connect(chorusSend).connect(game.audioBus.chorusInput);
      } else {
        node.connect(game.audioBus.master);
        node.connect(ambienceSend).connect(game.audioBus.ambienceInput);
        node.connect(chorusSend).connect(game.audioBus.chorusInput);
      }
    }

    function playMalletTone(frequency, startOffset = 0, duration = 0.58, volume = 0.04, pan = 0, brightness = 0.5) {
      const ctx = ensureAudio();
      if (!ctx) return;
      const start = ctx.currentTime + startOffset;
      const fundamental = ctx.createOscillator();
      const body = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const fundamentalGain = ctx.createGain();
      const bodyGain = ctx.createGain();
      const overtoneGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const envelope = ctx.createGain();

      fundamental.type = "sine";
      body.type = "triangle";
      overtone.type = "sine";
      fundamental.frequency.setValueAtTime(frequency * 1.018, start);
      fundamental.frequency.exponentialRampToValueAtTime(frequency, start + 0.065);
      body.frequency.value = frequency * 0.5;
      overtone.frequency.value = frequency * 2.997;
      fundamentalGain.gain.value = 0.88;
      bodyGain.gain.value = 0.19;
      overtoneGain.gain.value = 0.035 + brightness * 0.075;

      filter.type = "lowpass";
      filter.Q.value = 0.72;
      filter.frequency.setValueAtTime(3000 + brightness * 2400, start);
      filter.frequency.exponentialRampToValueAtTime(980 + brightness * 720, start + duration);

      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(volume * 0.31, start + Math.min(0.17, duration * 0.34));
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      fundamental.connect(fundamentalGain).connect(filter);
      body.connect(bodyGain).connect(filter);
      overtone.connect(overtoneGain).connect(filter);
      filter.connect(envelope);
      connectMusicalVoice(envelope, pan, 0.18 + brightness * 0.08, 0.06 + brightness * 0.05);

      fundamental.start(start);
      body.start(start);
      overtone.start(start);
      fundamental.stop(start + duration + 0.04);
      body.stop(start + duration + 0.04);
      overtone.stop(start + duration + 0.04);
    }

    function playGlassTone(frequency, startOffset = 0, duration = 0.72, volume = 0.014, pan = 0) {
      const ctx = ensureAudio();
      if (!ctx) return;
      const start = ctx.currentTime + startOffset;
      const partials = [1, 2.01, 3.98];
      const mix = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const envelope = ctx.createGain();

      partials.forEach((ratio, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = frequency * ratio;
        gain.gain.value = [1, 0.18, 0.055][index];
        osc.connect(gain).connect(mix);
        osc.start(start);
        osc.stop(start + duration + 0.05);
      });

      filter.type = "highshelf";
      filter.frequency.value = 1800;
      filter.gain.value = -4;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + 0.008);
      envelope.gain.exponentialRampToValueAtTime(volume * 0.22, start + 0.19);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      mix.connect(filter).connect(envelope);
      connectMusicalVoice(envelope, pan, 0.33, 0.12);
    }

    function playWarmPad(frequency, startOffset = 0, duration = 0.76, volume = 0.011, pan = 0) {
      const ctx = ensureAudio();
      if (!ctx) return;
      const start = ctx.currentTime + startOffset;
      const oscillatorA = ctx.createOscillator();
      const oscillatorB = ctx.createOscillator();
      const mixA = ctx.createGain();
      const mixB = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const envelope = ctx.createGain();

      oscillatorA.type = "sine";
      oscillatorB.type = "triangle";
      oscillatorA.frequency.value = frequency;
      oscillatorB.frequency.value = frequency;
      oscillatorA.detune.value = -5;
      oscillatorB.detune.value = 5;
      mixA.gain.value = 0.8;
      mixB.gain.value = 0.2;

      filter.type = "lowpass";
      filter.frequency.value = 680;
      filter.Q.value = 0.45;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.linearRampToValueAtTime(volume, start + 0.14);
      envelope.gain.setValueAtTime(volume * 0.78, start + duration * 0.5);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillatorA.connect(mixA).connect(filter);
      oscillatorB.connect(mixB).connect(filter);
      filter.connect(envelope);
      connectMusicalVoice(envelope, pan, 0.30, 0.16);

      oscillatorA.start(start);
      oscillatorB.start(start);
      oscillatorA.stop(start + duration + 0.05);
      oscillatorB.stop(start + duration + 0.05);
    }

    function playMurmur(states, changedIndices = [], beat = 1) {
      if (!game.soundOn) return;
      const counts = states.reduce((acc, note) => {
        acc[note] = (acc[note] || 0) + 1;
        return acc;
      }, {});
      const notes = Object.keys(counts).map(Number).sort((a, b) => a - b);
      const total = states.length;

      notes.forEach((note, index) => {
        const share = counts[note] / total;
        const pan = notes.length === 1 ? 0 : -0.38 + (index / Math.max(1, notes.length - 1)) * 0.76;
        const stagger = index * 0.032;
        playMalletTone(
          NOTES[note].frequency,
          stagger,
          0.62,
          0.021 + Math.sqrt(share) * 0.029,
          pan,
          0.32 + note * 0.11
        );
      });

      const size = game.puzzle.size;
      const melodicCells = changedIndices.length ? changedIndices : states.map((_, index) => index);
      const step = Math.max(1, Math.ceil(melodicCells.length / 6));
      melodicCells.filter((_, index) => index % step === 0).slice(0, 6).forEach((cellIndex, phraseIndex) => {
        const note = states[cellIndex];
        const row = Math.floor(cellIndex / size);
        const col = cellIndex % size;
        const octave = row < size / 2 ? 2 : 1;
        const pan = size === 1 ? 0 : -0.55 + (col / (size - 1)) * 1.1;
        const lilt = ((beat + phraseIndex) % 2) * 0.018;
        playGlassTone(
          NOTES[note].frequency * octave,
          0.075 + phraseIndex * 0.058 + lilt,
          0.66 + phraseIndex * 0.025,
          0.0085 + (phraseIndex === 0 ? 0.002 : 0),
          pan
        );
      });

      const lowestNote = notes[0] ?? 0;
      playWarmPad(NOTES[lowestNote].frequency * 0.5, 0.015, 0.78, 0.0078, -0.05);
      if (notes.length > 2) {
        const highestNote = notes[notes.length - 1];
        playGlassTone(NOTES[highestNote].frequency * 2, 0.22, 0.78, 0.006, 0.28);
      }
    }

    function playTurnCue(note = 0) {
      if (!game.soundOn) return;
      const safeNote = Number.isInteger(note) ? note : 0;
      playGlassTone(NOTES[safeNote].frequency * 2, 0, 0.34, 0.0095, 0);
      playMalletTone(NOTES[safeNote].frequency, 0.018, 0.22, 0.009, 0, 0.7);
    }

    function playSuccess() {
      if (!game.soundOn) return;
      const phrase = [0, 2, 1, 3, 2, 0];
      phrase.forEach((note, index) => {
        const finalNote = index === phrase.length - 1;
        const octave = finalNote ? 2 : (index >= 3 ? 2 : 1);
        playGlassTone(
          NOTES[note].frequency * octave,
          index * 0.095,
          finalNote ? 1.05 : 0.76,
          finalNote ? 0.017 : 0.012,
          -0.42 + index * 0.17
        );
        if (index % 2 === 0) {
          playMalletTone(NOTES[note].frequency, index * 0.095, 0.64, 0.017, -0.25 + index * 0.1, 0.52);
        }
      });
      playWarmPad(110, 0, 1.25, 0.012, -0.1);
      playWarmPad(164.81, 0.08, 1.18, 0.008, 0.12);
      playWarmPad(207.65, 0.16, 1.05, 0.0065, 0.22);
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
      if (game.soundOn) playTurnCue(2);
    }

    function toggleHint() {
      const willShow = els.hintText.hidden;
      els.hintText.hidden = !willShow;
      els.hintButton.textContent = willShow ? "Hide hint" : "Show hint";
      els.hintButton.setAttribute("aria-expanded", String(willShow));
    }

    function openHelp() {
      els.helpModal.hidden = false;
      requestAnimationFrame(() => els.closeHelpButton.focus());
    }

    function closeHelp() {
      els.helpModal.hidden = true;
      els.helpButton.focus();
      safeStorageSet("murmur-v4-seen-help", "yes");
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
    els.hintButton.addEventListener("click", toggleHint);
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

    document.title = `Murmur v${APP_VERSION}`;
    if (els.versionLabel) {
      els.versionLabel.textContent = `v${APP_VERSION}`;
      els.versionLabel.setAttribute("aria-label", `Version ${APP_VERSION}`);
    }
    loadLevel(0);
    if (!safeStorageGet("murmur-v4-seen-help")) openHelp();
