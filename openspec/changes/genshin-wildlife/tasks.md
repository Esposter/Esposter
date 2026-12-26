## 1. What a struck animal gives

- [x] 1.1 Map each bird and beast kind to its drop, and mark an animal struck so that it gives its drop once. Verify: strikeWildlife.test.ts, written first and seen failing, named after 'A Crimson Fox gives two Raw Meat when struck' and 'A struck animal gives nothing when struck again'.
- [x] 1.2 Keep a struck animal where it fell, so that stepping it does not flee. Verify: a test named after the scenario 'A struck animal does not flee', in checkWildlifeStepHit.test.ts.
- [x] 1.3 Run a startled bird from the player within its escape radius, and stand it idle again once its escape time has passed with the player out of reach. Verify: tests named after 'A White Pigeon flees when approached within its escape radius' and 'A fleeing animal returns to idle after its escape time', in checkWildlifeStepHit.test.ts.
- [ ] 1.4 Return a struck or picked up animal on its kind's refresh, as gathering points do. Verify: a test named after 'A defeated animal returns on its kind's refresh' written first and seen failing. Waits on the refresh each kind follows: the design names it only as 'their kind's policy', and no dataset the build reads holds one. Its source is the wiki's Wildlife page or the game's animal gather table, and the design's Decisions name the policy before the test is written.

## 2. Strikes reach the animals

- [x] 2.1 Move the animals into the session's combat beside the enemies, so the strike loop tests each against the attack area. Verify: tests named after 'A hit in the attack area strikes a bird' and 'A hit outside the attack area does not strike a bird'.
- [x] 2.2 [phase 6] Trigger a weapon's passive on a hit on wildlife, never an artifact set's. Verify: a test named after 'A weapon passive triggers on wildlife, an artifact set does not'. Passes in `getArtifactSetKit.test.ts`: the weapon's kit hears the struck animal and the artifact set hears none. The passive's own effect is genshin-weapon-enhancement 2.2's.

## 3. Material sources

- [x] 3.1 Pick up a material source as an item and remove it. Verify: a test named after 'A crystalfly picked up gives its item and vanishes'.

## 4. Boars and wildlife that fights back

- [x] 4.1 Make a boar charge at a player in its way, and Sumeru's beasts fight back. Verify: a test named after 'A boar charges a player standing in its way'.
- [ ] 4.2 At the archive step, not before: the built wildlife spec already places the boar and holds no scenario that an animal which does not flee is left alone, so the archive must keep both true while it merges the delta's ADDED requirements. Verify: `pnpm exec openspec validate genshin-wildlife --strict --no-interactive` passes before `pnpm exec openspec archive genshin-wildlife --yes`, and after it `openspec/specs/genshin/wildlife/spec.md` still states that the boar is placed and holds no scenario that an animal which does not flee is left alone.
  - Not ticked: the archive is the change's last step, and the change is not complete, since 1.4 and 5.1 wait on the refresh policy and the Animals subtree label. The archive is not a no-op either, since the delta's ADDED requirements add to the built spec.

## 5. Pets and each region's animals

- [ ] 5.1 [phase 5] Leave pets unable to be struck or picked up, and add each region's own animals when its region lands. Verify: a test named after 'A pet cannot be struck or picked up'. Deferred: no pet kind and no map label yet, see the design. Waits on the official map's Animals subtree carrying a Mondstadt cat or dog label, the source 5.2 names.
- [x] 5.2 [phase 5] Decide the pets' spawn source, either a label of the official map's Animals subtree or the Serenitea Pot's animal table, and record the choice in the design's Decisions with the source not taken and why. Verify: the design's Decisions name the source the pet kind's spawns read from, the one rejected and its reason, and task 5.1 names that source.

## 6. Animals and material sources

- [x] 6.1 [phase 0] Read a named clip's length and root translation from the JSON `clips` writes, and print its speed in metres a second, as `genshin:assets motion <component> <pattern>`, beside `timings`. Verify: a test over a fixture clip, written first and seen failing; then `pnpm -C scripts genshin:assets motion animals '^Ani_Animal_Fox_01_Scared$'` prints the length and the speed.
- [x] 6.2 [phase 6] Draw one generated silhouette per fleeing kind (White Pigeon, Crimson Fox, Squirrel, Boar) in place of its capsule, sized by the bounds [genshin-fishing task 5.2](../genshin-fishing/tasks.md) reads; a kind with no silhouette stays a capsule, standing in for the roadmap's `animal and critter meshes` line. Verify: tests named after 'A kind with a silhouette size is drawn as a silhouette' and 'A kind with no silhouette stays a capsule' in `getWildlifeShape.test.ts`, written first and seen failing.
- [ ] 6.3 [phase 6] Draw one stand-in per critter species group at each of its map points, standing in for the roadmap's `animal and critter meshes` line. Verify: tests named after 'A critter stands at each of its points' and 'A critter whose picked item is a chest stands at no point', written first and seen failing.

  Mounted: the pickups store no longer reads Mondstadt alone. `useRegionData` reads each region's `materialSources/<region>` as the region comes within reach, through the chest's per-region pattern (`regionMaterialSourceMap`); the session hands the regions' sources to Windrise, which mounts the critters, and a source picked up is kept out of the world by a picked set in the pickups store. The region read and the picked-source test were each seen failing with their code reverted. Not ticked: the verify's two named tests, 'a critter stands at each of its points' and the chest one, predate this change, so their seen-failing run is not shown; and a critter standing at its points in a region other than Mondstadt is for the owner's world check.

- [x] 6.4 [phase 6] Add the other critter groups' labels to the material-source list and join each to its gather row by the name join the crystalflies use, so that each group's pickup gives its item and vanishes. Verify: `pnpm -C scripts genshin:assets materialSources --dry-run` prints the matches per group and the rows that do not join, and the join test 'a critter label joins the item its gather row gives, and stands at its point' (`scripts/src/services/genshinAssets/materialSources/readMaterialSourceItemIdMap.test.ts`) was seen failing with the critter labels reverted to the crystalfly list (`expected Map{} to strictly equal Map{ 275 => { hasStandIn: true, …(1) } }`) and passes restored. The pickup test 'A picked critter gives its item and vanishes' never reached the join: with the four 6.4 scripts files reverted it still passes (2 of 2), since the pickup takes each source's kind as its item whichever group it is in, so it was not the test that 6.4 was seen failing by.
- [ ] 6.5 [phase 7] Write each fleeing kind's escape time and flight speed from its run clip (task 6.1) into the wildlife constants in place of the provisional values, and leave the escape radius provisional. Verify: tests named after 'A startled animal runs at its clip's speed' and 'A clip without root motion keeps the provisional speed', written first and seen failing; the printed motion matches each constant, and `checkWildlifeStepHit.test.ts` passes.

  Blocked: the run clips are read from the install, which only the owner exports with `pnpm -C scripts genshin:assets clips animals`; then `genshin:assets motion animals '<pattern>'` gives the numbers this task writes.

- [ ] 6.6 [phase 7] Write the fit that reads each fleeing kind's game mesh into our silhouette parameters, register it in the fit map, and publish it under its own key. Verify: `pnpm -C scripts genshin:assets fit animals --dry-run` prints the same counts on a rerun, and `pnpm -C scripts genshin:data verify` passes after `fit animals --only <key>`.

  Blocked: the fit reads the exported animal meshes, which only the owner extracts with `pnpm -C scripts genshin:assets extract animals`; then `genshin:assets fit animals --dry-run`, and publish with `--only <key>`.

- [ ] 6.7 [phase 7] Write the fit that reads each critter species group's game mesh into a stand-in silhouette, and publish it under its own key. Verify: as task 6.6, for the critter keys.

  Blocked: as task 6.6, for the critter groups' meshes.

- [ ] 6.8 [phase 7] [waits: genshin-wildlife task 5.1] Write the fit and publish for the cat and dog models, which the pet kind draws once task 5.1 lands. Verify: `pnpm -C scripts genshin:assets fit animals --dry-run` names the pet records, and `pnpm -C scripts genshin:data verify` passes after publish.

  Blocked: the cat and dog models come from the owner's `extract animals`; the pet kind waits on genshin-wildlife task 5.1.

## 7. Icons and publication

- [ ] 7.1 [phase 6] [waits: genshin-fishing task 5.4] Trace each exported animal icon at full resolution with `pnpm -C scripts genshin:parity trace <source>` into a path of ours, and draw it beside its codex entry in the archive's Living Beings. Verify: the trace writes a path for each icon, and a test named after 'An untraced icon stays a disc', written first and seen failing.

  Blocked: the animal icons are traced from the exports [genshin-fishing task 5.4](../genshin-fishing/tasks.md) names, which the owner runs; then `pnpm -C scripts genshin:parity trace <source>` per icon at full resolution.

- [x] 7.2 [phase 6] Record the animal icons' art gap as an `Asset:` line under Phase 6 of the roadmap, in the form the Phase 2 lines use, naming the archive's Living Beings as the entry it is needed by. Verify: the line sits under Phase 6 in `openspec/changes/genshin-roadmap/tasks.md`, and `pnpm -C scripts exec vitest run src/services/openspec` passes.
- [ ] 7.3 [phase 7] Check the published wildlife records and served files against the asset exclusion rule. Verify: a test named after 'The published wildlife assets contain no game files', written first and seen failing, checks the published keys and served files for game meshes, textures, clips and icons.

  Blocked: the check needs the animal records from tasks 6.6 to 6.8.
