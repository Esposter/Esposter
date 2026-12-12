## Purpose

The parametric building kit that builds Liyue's towns, and the palette its materials are drawn in. A building is a stone terrace, red lacquer columns and beams with openwork lattice between them, and one to three roof tiers, each with upturned eaves and ridge ornaments. It is merged into one geometry per material, so a building is three draws.

## Requirements

### Requirement: Building form

A Liyue building SHALL be a stone terrace with lacquered columns and beams, and one to three roof tiers stacked above its walls.

#### Scenario: Three tiers stack upward

- **WHEN** a building is built with three roof tiers
- **THEN** each tier above the first is raised one tier height above the one below

#### Scenario: Single tier

- **WHEN** a building is built with one roof tier
- **THEN** its roof rises from the top of its walls (`createLiyueBuildingGeometries` in `packages/genshin-world/src/services/liyue/createLiyueBuildingGeometries.ts`, where tier 0's `baseY` is `wallTop`, set by its `wallTop` constant)

### Requirement: Bays and columns

Along each wall a building's bays SHALL be the fewest that keep each no wider than three metres, spread evenly, with a column at each bay's start and at the far end.

#### Scenario: Wall wider than a bay

- **WHEN** a wall is longer than three metres
- **THEN** it is divided into the fewest evenly spaced bays, none wider than three metres (`getLiyueBays` in `packages/genshin-world/src/services/liyue/getLiyueBays.ts`, with the bay width in `LIYUE_BAY_WIDTH` in `packages/genshin-world/src/services/liyue/constants.ts`), and a column stands at each bay's start and at the far end of the front and back walls (`createLiyueBuildingGeometries` in `packages/genshin-world/src/services/liyue/createLiyueBuildingGeometries.ts`)

### Requirement: Lattice openwork

Each bay between two columns SHALL carry a lattice panel with a rail at its sill and at its head and a bar every cell between them.

#### Scenario: Lattice between columns

- **WHEN** a bay lies between two columns
- **THEN** its lattice shows bars standing flat to the wall (`createLiyueLatticeBoxes` in `packages/genshin-world/src/services/liyue/createLiyueLatticeBoxes.ts` draws each bar as a box square in section, its side `LIYUE_LATTICE_BAR_SIZE` in `packages/genshin-world/src/services/liyue/constants.ts`, and `createLiyueWallBox` in `packages/genshin-world/src/services/liyue/createLiyueWallBox.ts` centres it on the wall's face, so it lies in the wall's plane)

### Requirement: Upturned eaves and finials

Each roof tier SHALL rise in a shell that is steep at the eave and levels toward the top, with its eave corners lifted and a finial on each top corner.

#### Scenario: Eave corners lift

- **WHEN** a roof tier is drawn
- **THEN** its eave corners curl upward past its middle (`createLiyueRoofTierGeometry` in `packages/genshin-world/src/services/liyue/createLiyueRoofTierGeometry.ts` lifts each point by `LIYUE_ROOF_EAVE_CURL` in `packages/genshin-world/src/services/liyue/constants.ts`, times its squared distance from the centre and halved, scaled down linearly up the shell, so a corner lifts more than a side's middle and the top does not lift)

### Requirement: One geometry per material

A building SHALL be merged into one geometry per material, so that it is drawn in three draws.

#### Scenario: Building is drawn

- **WHEN** a building is drawn
- **THEN** it takes three draws, one for each material (the `BuildingKit.Liyue` entry of `BuildingKitPartsMap` in `packages/genshin-world/src/services/world/BuildingKitPartsMap.ts` returns three parts, and the `SceneMesh` loop over `buildingParts` in `packages/genshin-world/src/components/World/Landmark/Building/Index.vue` draws one mesh of each)

### Requirement: Palette hues

The building palette SHALL draw lacquer in red and gold and terraces in stone, with these hues provisional until fitted against the reference.

#### Scenario: Building colours

- **WHEN** a building is shown
- **THEN** its columns and beams read red and gold and its terrace reads as stone

## Open

- [ ] **Columns and beams read red and gold, and the terrace reads as stone** — contradicted by `packages/genshin-world/src/services/liyue/constants.ts`'s `LIYUE_LACQUER_COLOR` and `LIYUE_ROOF_COLOR`: the lacquer that holds the columns, beams and lattice (the returned `lacquer` part of `createLiyueBuildingGeometries` in `packages/genshin-world/src/services/liyue/createLiyueBuildingGeometries.ts`) is red (`LIYUE_LACQUER_COLOR`), and the gold is the roof's (`LIYUE_ROOF_COLOR`), each given its part by the `BuildingKit.Liyue` entry of `BuildingKitPartsMap` in `packages/genshin-world/src/services/world/BuildingKitPartsMap.ts`, where the page holds the columns and beams as red and gold. The hosted palette record, `regions/liyue/palette`, replaces these where it samples them, and it is not on disk.
