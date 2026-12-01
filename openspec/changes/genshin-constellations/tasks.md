## 1. Activation

- [x] 1.1 Refuse Activate when all six constellations are active or no Stella Fortuna is held. Verify: tests named after the scenarios 'Activate is disabled with no Stella Fortuna held' and 'Activate is disabled when all of the set's constellations are active', seen failing first.
- [x] 1.2 Activate the next constellation and spend one Stella Fortuna when Activate is pressed. Verify: a test named after the scenario 'Activate makes the next constellation active and spends one Stella Fortuna', seen failing first.
- [x] 1.3 Add each wish's Stella Fortuna to its characters as the draw lands. Verify: a test named after the scenario 'a duplicate draw adds its Stella Fortuna to the character at once', seen failing first.

## 2. Constellation effects

- [ ] 2.1 Write each constellation's switch in its character's kit module, applying only when active. Verify: tests named after the scenarios 'an active constellation's switch changes its character's kit' and 'an inactive constellation changes nothing', seen failing first. Blocked: most constellations have no switch yet. A kit module that names a constellation's unbuilt mechanic does so in a comment beside the function it concerns.

## 3. Traveler's sets

- [x] 3.1 Choose the Traveler's element set from the resonated statue and unlock each set by its source. Verify: tests named after the scenarios 'the Traveler's set follows the resonated statue's element' and 'a Traveler set stays locked until its source is done', seen failing first.

## 4. Wish showing

- [x] 4.1 Show the Stella Fortuna each draw brings on its result card. Verify: a test named after the scenario 'a duplicate's result card shows its Stella Fortuna', seen failing first.
- [ ] 4.2 Show the Masterless Stella Fortuna a five-star past six copies brings on its result card. Verify: a test named after the scenario 'a five-star past six copies' result card shows its Masterless Stella Fortuna', proven failing with its fix reverted (the `testing` skill's regression proof).

## 5. Gate constants through the shared kit constants

- [ ] 5.1 Replace each kit's local ascension and constellation gate constants (`ASCENSION_1`, `ASCENSION_4`, `CONSTELLATION_2`, `CONSTELLATION_4`, `CONSTELLATION_6` and the rest of the names `packages/genshin-world/src/services/kit/constants.ts` exports) with imports from that file, across the character kit modules under `packages/genshin-world/src/services/kit`, which still define their own copies (`flinsKit.ts`, `chevreuseKit.ts`, `tighnariKit.ts` and the rest). Scope the sweep first: a copy whose value differs from the shared one, or a name the shared file does not export, is decided before it moves. Verify: `grep` finds no local `ASCENSION_` or `CONSTELLATION_` definition outside `constants.ts`, and the existing kit suites stay green.
