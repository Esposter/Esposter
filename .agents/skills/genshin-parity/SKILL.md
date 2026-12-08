---
name: genshin-parity
description: Apply when building or changing a Genshin screen or scene (loading, login, menus, prompts, HUD, the world) to match the game, tracing a glyph, measuring a reference, extracting or fitting to the game's assets, matching an animation, recreating a piece of its music, or touching packages/genshin-world's or packages/genshin-interface's components, parity page or visual suites, or scripts/src/genshinParity. Esposter's image-driven parity loop for matching the game's screens, scenes and music.
---

# Genshin Parity

The loop and why it is shaped this way are `openspec/specs/genshin/parity/README.md`, and the route a question takes through the game's own files, a shader's port among them, is `openspec/specs/genshin/game-reading/design.md`. This skill is the rules each step follows.

## Settled — do not re-propose

Each direction's full statement, with the pointers it carries, is `references/settled-directions.md`.

- **Committing a reference's bytes** — a reference is committed to git as lossless WebP, beside its fixture variant's snapshot or flat in `packages/genshin-world/parity/references/`; `compare` and every command that reads a reference read that file, and a missing one is an error. The manifest names each file's hash, and `references pack` writes the file and its row (`references/settled-directions.md`).
- **Asking the user to record what is published** — a search (wiki, installed game, community dump, public video) comes first, and a value nothing published shows is estimated, never recorded on request.
- **Waiting on the user for a recording, or asking for one** — users do not record for this workflow; a value comes from a still, a public clip or an extracted animation, else a provisional estimate ships.
- **Getting past a wiki file host's challenge with header tricks or browser impersonation** — a wiki file is fetched over `node:https` with the wiki's Referer, which the host serves; Node's `fetch` (undici) is answered with a Cloudflare challenge even with the Referer, so no further header or user agent is added to get past it.
- **Reading leaked server data, or looking in the client for group scripts** — the community's group scripts come from an unlicensed leak, and the client holds no group script at all.
- **Sending input to the game** — the tool records the game and the user plays, since injected input is botting under the game's terms.
- **Rendering a screen through Nuxt to check it** — the parity page renders a screen on plain Vite, and a Nuxt build per check is too slow.
- **A hand-kept list of screens** — a screen is on the page and in the suite by its `Index.fixture.ts`, never by a list.
- **Shipping or committing anything taken from the game's files** — only the generated text slices and the reference screenshots are committed; audio, models, meshes and tables never are.
- **Decoding the Excel and BinOutput tables through the code metadata** — the only public decoder is pinned to an older patch, so the tables stay the community dump's.
- **Injecting anything into the running game** — the install's offline code metadata may be read, and the running game is never touched.
- **A `genshin-assets` package** — nothing extracted but game text is committed, so such a package would be empty; the packages stay three.
- **Tracing below full resolution** — a trace starts from the source's full resolution and enlarges a small mark before it is traced.
- **Gating the music's noise on how much of a band lies on our partials** — the share cannot separate the lowest band from its neighbour, so the gate runs through the noise solve's masks instead.
- **Masking a note's partials in the noise solve through its voice's whole release** — a shorter mask leaves too few readings, and they decide the solve.
- **Subtracting a synthesis of our own tones before reading the noise** — a note's envelope spreads next to nothing past the partials' clearance, so the noise barely moves.
- **Starting a note's noise between two sample frames** — the loop is then read between samples and loses the top band.
- **Choosing a recorded instrument by its fitted profile** — ranking by harmonics and envelope charges a faint high overtone as much as a loud low one.
- **Carrying a tuning from a recorded instrument's own fit** — each library's mappings already tune its recordings, so a voice keeps the game's fitted tuning.
- **Choosing recorded instruments by the bands alone** — the bands are blind to pitch, so a candidate's pitch must be kept as well.
- **Looking in the sampled render for a pitch loss every recording shares** — the loss was the instruments chosen, not the recordings.
- **Carrying the game's swells in each note's velocity** — a velocity is fixed when its note starts, so the swell goes in each segment's expression.
- **A fixed equaliser over the shipped music, or over a layered mix** — its gains, fitted on one half of a piece, do not hold on the other.
- **A reverb to close what the recorded instruments leave** — the gaps are short of spectrum rather than ring, and a reverb only lengthens what a note already holds.
- **Joining a transcribed note to the one before it at its pitch** — the game's fundamental does not rise at the note's start, so a joined note sits on the wrong part of its decay.
- **Taking a note's level and decay at the frame the voice's median attack predicts** — the first piece then decays too little and loses pitch agreement.
- **A decay per octave of overtones on the synthesizer** — the fit reads the overtones dying faster, yet playing it moves no score.
- **Holding the first piece's pitch with the catalogue's recordings** — solved for pitch alone, none reaches the synthesizer's agreement.
- **Softening a component to match a recording's blur** — the game draws its text crisp, so `compare` softens our shot by the sigma measured on its reference screenshot instead. The world behind a full-screen menu is the overturned exception: `GameScreen`'s `isWorldBlurred` blurs and washes it, never the menu (`references/settled-directions.md`).
- **Pausing the compute queue along with other work** — only the user stops the queue; a feature lane's stop never does.
- **Keeping noise levels past `MUSIC_DECIMALS`** — it moves the listening score by hundredths of a decibel.
- **Gating an image on its compare, or on a reference** — every screen and variant gets an image written by `approve`, since an image is a snapshot of the render and not a judgement of the game; the score is a report (`references/approval.md`).
- **A fixed `Provisional (<item>)` marker that one exact check reads, in place of the wording recipe.** No rung: the marker is placed by judging that a value is provisional, and a provisional value written without one is invisible to any exact check, so the wording recipe (`scripts/src/services/sweeps/genshinRecordingWait/`) stays, and a wait is fixed by naming its roadmap item (`.agents/ledgers/genshin-parity.md`, item 1).

## Rules

- **The game is what a change is judged against; an approved image is only the baseline that catches a later change in our own render.** A change to what a screen, a scene or a motion shows is checked against the game before it is called done: `compare` against its reference, or its values against the game's own files, and the report says which. Where neither exists, the spec's Open says it is unchecked against the game, and nothing calls it matched. A delegated brief for such a change names this check, since an agent runs only what its brief names.
- **Numbers before looking:** run `pnpm -C scripts genshin:parity compare <reference>`: its last stdout line is JSON with the score, the bar and the worst cells of the grid, each with both images' mean colour, so where the error is read there and not from the difference image. `genshin:parity probe <reference> <x> <y> <width> <height>` reads a rectangle's colour, ink and edges off both images as JSON. Zoom only on a cell or a rectangle the JSON names (`references/compare.md`).
- **A figure a comment derives from the values it prints (a difference, a ratio) is computed from those values before it ships**, so a figure typed by hand cannot disagree with the numbers beside it.
- **An agent writes a screen's image with `genshin:parity approve` after each change, whatever its compare scores: an image is a snapshot of the render, and the score beside it is a report** — `references/approval.md`.
- **A new screen is built in a fixed order: its reference, its fixture, its component, `compare`, `approve`, then the visual suite** — `references/approval.md`. A reference is hunted once per component, never again to approve its image.
- **A screen's load is held to its budget by the load bench**, `pnpm -C scripts genshin:parity load <screen>` (`openspec/specs/genshin/load-budget/design.md`).
- **A landmark or area missing from the extract is looked up in the dump before it is called missing** — its name is searched in `extracted/maps/index.tsv` first, and a mesh the index holds is a name-pattern gap (`references/data-sources.md`).
- **What a screen draws** — the rule is `openspec/specs/genshin/parity/screens/design.md`'s ("What a screen draws"): before a new element ships, its game reference is cited in its spec, and `scripts/src/workspace/genshin/genshinComponentReference.test.ts` names any component it cannot place.
- **A reference is taken from the game's files first, then several published videos compared, then an estimate; whatever rests on an estimate is marked a stand-in and claims no score** — a stand-in that reads as built is found by the owner's ear or eye instead of by a number.
- **A task for something a player sees or hears is ticked only once it plays or draws in the world** — a clip registered or a selector built that nothing calls is not the thing.

## Reference pages

- `references/settled-directions.md` — when a proposal matches a `Settled` line and its full statement is needed.
- `references/toolbox.md` — before any pass or round on a screen or scene, and whenever a loop stalls: which tool answers each unknown, pass by pass.
- `references/interface.md` — when laying out, styling, setting text on or comparing a 2D screen.
- `references/glyphs.md` — when a mark, a logo or an element glyph is traced, found as a vector or filled.
- `references/motion.md` — when recording the game, reading a timing off a recording, holding a screen's motion or testing what only a browser plays.
- `references/scene.md` — when deriving, arranging, fitting, lighting or posing a 3D scene, or running a witness solve.
- `references/sound.md` — when a sound effect of the game is found, fitted, played or timed: the audio pass beside the music.
- `references/compute-queue.md` — when a long run is owed with no judgement left in it, or when running one: the compute queue's pages and how a runner takes an item.
- `references/music.md` — when recreating a piece of the game's music, or changing its fit, its player or `listen`.
- `references/data-sources.md` — when a table is missing from the dump, a landmark or area is missing from the extract, a dump field is obfuscated, or a fit or loop publishes its record.
- `references/components.md` — when adding a component, its fixture, or its reference index.
- `references/approval.md` — when approving a screen's images or citing a reference for one.
- `references/redesign-wave.md` — when several screens are redrawn at once by agents on worktrees of their own, or one such agent is briefed: the loop, the keep rule, the new-screen and shared-piece passes, and the limits.
- `references/deriving.md` — when deriving a screen, a surface or a scene in passes.
- `references/parity-page.md` — when a command renders the world, a frame stalls, the parity page is served, or the visual suite runs in a fresh worktree.
- `references/tools-and-estimates.md` — when a loop has not converged, a tool is built or pruned, or a value is estimated.
- `references/compare.md` — when a screen's `compare` score is judged against its target, or its snapshot row is rewritten.
