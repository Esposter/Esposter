# Characters

## Why

No motion of the game plays in the world. A character breathes and swings its limbs by code, holds one frozen pose in the air, stands still while it climbs or swims, and does not move at all while it attacks, casts, is hit or falls. The game holds a clip set of a few hundred named motions for each playable character, so the gap is not a few animations but the way one is read and played.

## What Changes

Characters move as the game's characters do, and how far we are from that is measured.

- The game's muscle curves are converted to bone poses, solved against the clips' own foot and hand goals.
- Every playable character plays its own motions: movement first, then combat, then the rest, over one standard list read from the game's clip names.
- One generated record says which motion of which character plays and how close it is, and nothing in it may go backwards.
- Scale and the terms beside a chosen character, already built, stay with this change.

## Capabilities

- **genshin/characters** (modified)

## Waiting on

- `openspec/changes/genshin-recreation-passes/`: the motion pass that fits a loop.
- Game install and game exports, which the clips and models are read from.

## Impact

- The character model in the Genshin world and its pose under the character controller and the kits.
- The asset tooling that decodes, converts, fits and publishes motion.
