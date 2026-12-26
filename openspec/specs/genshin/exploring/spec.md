# genshin/exploring Specification

## Purpose

Teleport Waypoints as jump targets: each ground waypoint on the official map, paired with the scene's transport point it stands at, is listed on the map, the minimap and the jump list once the player has unlocked it, named by its area. A jump to a statue or a waypoint lands the character at the game's own arrival place, facing its turn (the landing is `packages/genshin-world/src/services/map/computeJumpPose.ts`, tested by `computeJumpPose.test.ts`; the list is `packages/genshin-world/src/components/Map/JumpList/Index.vue`; the pairing is `scripts/src/services/genshinAssets/fit/toPairedLandmarks.ts`, tested by `toPairedLandmarks.test.ts`; the arrival is the transport point's place and turn, read from `{data-root}/genshin-parity/text/BinOutput/Scene/Point/scene3_point.json`, whose points carry `tranPos` and `tranRot`).

## Requirements

### Requirement: A Teleport Waypoint is a jump target

A Teleport Waypoint SHALL be listed as a jump target on the map, the minimap and the jump list once the player has unlocked it, named by its area.

#### Scenario: A waypoint is listed as a jump target

- **GIVEN** the player has unlocked a Teleport Waypoint in a region
- **WHEN** the player opens the map
- **THEN** the waypoint is listed as a jump target named by its area

#### Scenario: A transport point with no paired map waypoint is not a waypoint

- **GIVEN** a transport point of the scene has no ground waypoint on the official map that pairs with it
- **WHEN** the player opens the map
- **THEN** that point is not listed as a waypoint

### Requirement: A jump lands at the game's arrival point

A jump SHALL land the character at the landmark's arrival place, facing the arrival's turn.

#### Scenario: A jump lands at the game's arrival point

- **GIVEN** the player has jumped to a statue or a waypoint
- **WHEN** the jump completes
- **THEN** the character stands at the landmark's arrival place, facing its turn

### Requirement: Every region can be travelled to

Each region of the open world SHALL hold the Teleport Waypoints and the statues the game places in it, wherever its points and the scene's agree.

#### Scenario: Every region has a place to travel to

- **WHEN** the regions' landmarks are read
- **THEN** each region holds Teleport Waypoints
- **AND** each region holds a statue

#### Scenario: A region whose map fit is over its bar has no waypoints

- **GIVEN** a region whose points do not agree with the scene's
- **WHEN** its landmarks are written
- **THEN** it holds no waypoint

### Requirement: A landmark's id names what it is

A waypoint's and a statue's id SHALL name its region, its kind and its scene point, so a save that holds the id alone says all three.

#### Scenario: A statue's region and point are read from its id

- **GIVEN** the id of a statue in Liyue
- **WHEN** it is read
- **THEN** it gives Liyue, a Statue of The Seven and its scene point

### Requirement: A landmark stands on what the world builds

A waypoint, a statue and a domain entrance SHALL stand on the floor the world builds at or under the game's height there, and on the ground where it builds none.

#### Scenario: A waypoint stands on the ground where nothing is built

- **GIVEN** a waypoint the game stands on a rock the world does not build
- **WHEN** its region's landmarks are written
- **THEN** it stands on the ground under the game's place

### Requirement: Each region's Oculi are its own

The world SHALL hold the Oculi of every region within reach, and count each for the region it stands in.

#### Scenario: An Oculus found counts for the region it stands in

- **GIVEN** an Oculus in Liyue
- **WHEN** the character touches it
- **THEN** Liyue's count rises by one
- **AND** no other region's does

## Open

- [ ] **A jump to a statue or a waypoint lands the character at the game's arrival place, facing its turn** — no source yet: the arrival of each statue and waypoint outside scene 3 is not read from its scene's point file; `scripts/src/services/genshinAssets/world/readSceneTransportPoints.ts` reads only the Windrise point's file (`scripts/src/services/genshinAssets/shared/DerivedAssetComponentMap.ts`'s `DerivedAssetComponent.Windrise` entry), and the dump holds no other scene's point file (`{data-root}/genshin-dump-backup-6.6/BinOutput/Scene/Point/`), so a statue or waypoint outside scene 3 with its own point file settles it.
