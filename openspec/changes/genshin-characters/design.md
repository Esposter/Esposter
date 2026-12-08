# Characters

This page builds on [characters](../../specs/genshin/characters/README.md) as built: the engine reads a character's official model pack, draws it in the game's character shader, and holds it on the [character controller](../../specs/genshin/character-controller/design.md)'s body. A pose written in code stands in for the game's motion. What is left is that motion.

## Decisions

- **The standard motion list is read from the game, never written by hand.** A motion is a clip name's suffix, and the standard list is the suffixes most characters' clip sets own. A list typed into a page was rejected: it would hold what its author remembered, and the game holds a few hundred.
- **Movement, then combat, then the rest.** Movement is `Standby`, `WalkCycle`, `RunCycle`, `SprintCycle`, their stops and turns, `Jump`, `FallToGround*` and `Fly*`. Combat is `Attack_0*`, `ExtraAttack*`, `FallingAttack_*` (the plunge: its start, its fall and its strike), `ElementalArt*`, `ElementalBurst*`, `Hit_*` and `Death*`. The rest is `Climb*`, `Swim*`, `Dive*` (underwater, not the plunge), `Sit*`, `WeaponStandby` and the `Show_*` and screen poses.
- **The muscle conversion is to be solved, not guessed.** The spine, arms and legs are driven by a clip's muscle curves, and the same clip holds where each foot and hand must be. So each muscle's axis, sign and limit under the avatar's description is a fit whose error is a distance, taken over every frame of some clips and judged on clips the fit never saw. Trying one formula after another was rejected: it ended with a leg several centimetres out and no direction to go. A fit judged only on its own clips was rejected, since it can bend to them.
- **Its motion is fitted to the game's own clips** in the [recreation passes](../genshin-recreation-passes/design.md)' motion pass, so only the fitted parameters ship, never a motion file. How far and how fast the body moves stays the controller's.
- **The fitted parameters are each bone's track sampled over a short loop.** The set is larger than a gait model's, and that is the cost taken. Rejected: a few gait parameters per state, from which a computed pose can miss the clip it stands for.
- **One generated record states coverage and closeness.** It holds the standard list, and under each character only the motions that play, each with its score from the motion measure; a motion absent from it is missing, and one played by code is a stand-in. A command prints the totals and the worst few. A hand-kept table was rejected as a second copy that drifts, and committed picture strips as bytes a number already answers.
- **A score is a report and coverage is a gate.** A motion that stops playing fails CI. A closeness score never blocks, since a number can pass what an eye refuses and the owner judges how a motion feels.
- **References are taken in order: the game's files, then published video, then an estimate marked as a stand-in.** Where video is used, several are compared and the score carries what the video itself cannot resolve; how one is searched for and fetched is the [parity references](../../specs/genshin/parity/references/design.md) page's.
- **Its scale is the game's.** The Traveler's is measured and read by id through `getCharacterPmxUnitMetres`; every other character keeps `CHARACTER_PMX_RECKONED_UNIT_METRES` until its own game model is measured with `genshin:assets measure`.
- **The Traveler is converted and fitted first**, then every character with a clip set of its own.
- **Its terms are shown beside the character the Character screen shows.**

## How it works

```mermaid
flowchart LR
  INDEX["The asset index's clip names"] --> LIST["The standard motion list"]
  CLIPS["A character's clips: bone and muscle curves"] --> SOLVE["Muscle conversion, solved against the foot and hand goals"]
  SOLVE --> FIT["The motion pass: each bone's track"]
  FIT --> PUBLISH["Published loops, per character"]
  BODY["Movement state and kit action"] --> PICK["The motion picked"]
  PUBLISH --> PICK
  PICK --> POSE["The model posed each frame"]
  LIST --> RECORD["Coverage record"]
  PICK --> RECORD
  FIT -->|score| RECORD
```

## Open questions

- **The muscle conversion is unsolved.** The [assets page's notes](../genshin-assets-characters/design.md) hold the variants tried and their errors. What to read before another fit, recalled and unchecked against any source: a goal's rotation is its bone's rotation times the bone's `postQ`; a foot goal sits the bone's axis length along that frame's x; goals are held in the body's frame and divided by the avatar's human scale; the body's rotation is built from the hip and shoulder joints rather than taken from the hips bone; and the exports and the avatar's quaternions may not share a handedness. The goal frame is confirmed from Unity's own source first, since the fitted scale and the rig's disagree.
- **The decoded rotation tracks.** With the decoder's streamer fixed, the weapon and finger rotations moved by a few degrees, and which reading is right is open ([upstream draft](../../specs/genshin/derived-assets/animestudio-upstream/design.md)).
- **How a motion starts, ends and hands over.** The asset index names no animator controller, so transitions come from the clip names (`_BS` start, `_Loop`, `_AS` end), the kits' frame data and video.
- **Characters whose clips sit under another name.** A few sets read as nearly empty by name, so their clips are found before they are called missing.
- **The size bar.** Nothing yet says how large a character's loops may be to ship.

## Key files

| File                                                                            | Role after the change                                      |
| :------------------------------------------------------------------------------ | :--------------------------------------------------------- |
| `scripts/src/services/genshinAssets/fit/createCharacterMotionEntry.ts`          | Writes a character's fitted loops for publishing           |
| `scripts/src/services/genshinAssets/fit/measureMotionLoop.ts`                   | The score: each bone against the decoded frames            |
| `scripts/src/services/genshinAssets/shared/DerivedAssetComponentMap.ts`         | Names the clips each character's component reads           |
| `packages/genshin-world/src/components/Character/Model/Index.vue`               | The model, posed by the published motion                   |
| `packages/genshin-world/src/services/character/constants.ts`                    | The clip each body state plays, and each character's scale |
| `packages/genshin-world/src/services/character/selectTravelerLocomotionClip.ts` | Picks the Traveler's clip for a body state                 |

## Sources

- Each official model's bundled terms, as the [characters](../../specs/genshin/characters/README.md) page cites them.
- Clip names, lengths and sharing, read from the installed game's asset index.
- [KQM Theorycrafting Library](https://library.keqingmains.com/) — plunge, movement and cancel behaviour.
