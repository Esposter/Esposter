## 1. Traveler's clips

- [x] 1.1 Register the Traveler's four locomotion clips and record each clip's seconds and the bone paths its curves move. Verify: `pnpm -C scripts genshin:assets clips traveler` prints the four clips with their seconds and bone paths, with the game closed.

## 2. Motion

- [x] 2.1 Fix the form of the fitted parameters as each bone's track sampled over a short loop, the form the design's decisions name. Verify: the choice is written into the design before the motion pass fits anything.
- [ ] 2.2 Solve the muscle conversion: fit each muscle's axis, sign and limit to the clips' foot and hand goals. Verify: a test named after the scenario 'a converted pose puts the feet and hands where the clip does', and the fit's own run printing the worst distance over clips it was not fitted on.
- [x] 2.3 Pick the Traveler's movement clip by the body's state: the walk cycle while it walks, the standing motion while it is still. Verify: tests named after the scenarios 'the Traveler's walk cycle plays while it walks' and 'the Traveler's standing motion plays while it is still', in `selectTravelerLocomotionClip.test.ts`. Built: `selectTravelerLocomotionClip`. The field player resolves these names when the mesh carries clips. The pinned packs still use the procedural pose pending task 2.4.
- [ ] 2.4 Fit the Traveler's movement clips, publish them, and play them by the body's state in place of the code pose. Verify: `pnpm -C scripts genshin:data verify` passes after the publish, with the Traveler's clips in the lock, and the Traveler's model plays the clip `selectTravelerLocomotionClip` picks from them, the two scenarios of task 2.3 holding that choice. Not built: the fit and the publish, which read the Traveler's exported clips from the game install (task 1.1's `genshin:assets clips traveler`), and an end-to-end check of the published model in motion.

The [optional pack playback path](../../specs/genshin/characters/drawing/design.md#optional-motion-for-a-field-model) now accepts rig-local tracks for any field model. This does not complete the character-specific asset work in 2.4.

## 3. Scale

- [x] 3.1 Measure the Traveler's height from the game's own model and replace the reckoned unit with it. Verify: a test named after the scenario 'the Traveler's model stands at its game model's height', seen failing first.

## 4. Terms

- [x] 4.1 Show the terms view beside the character the Character screen shows, in the loader at its foot, in place of its button and dialog. Verify: a test named after the scenario 'a chosen character's terms show beside it', seen failing first.

## 5. Coverage

- [ ] 5.1 Generate the coverage record and the command that prints its totals and worst motions. Verify: a test named after the scenario 'a motion that stops playing fails the coverage check', seen failing first.

## 6. Combat

- [ ] 6.1 Play each normal and charged attack's motion with the kit's own action and timing. Verify: a test named after the scenario 'each normal attack hit plays its own motion'.
- [ ] 6.2 Play the plunge, skill, burst, hit and death motions. Verify: a test named after the scenario 'a plunge plays its start, its fall and its strike'.

## 7. Every character

- [ ] 7.1 Convert, fit and publish every character with a clip set of its own, finding the sets filed under another name. Verify: a test named after the scenario 'a character moves by its own clips'.
- [ ] 7.2 Play the idle shows, climbing, swimming and sitting. Verify: a test named after the scenario 'a character left standing plays its idle show'.
