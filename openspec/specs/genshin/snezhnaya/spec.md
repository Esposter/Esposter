## Purpose

Snezhnaya's built parts. Everfrozen Earth stands as the game places it, Snezhnograd and the Zapolyarny Palace in it, and the Kresnik's Torch is a stone plinth, shaft and brazier with a flame standing in its cup.

## Requirements

### Requirement: Snezhnograd stands as the game places it

Snezhnograd SHALL stand in Everfrozen Earth with its streets and the Zapolyarny Palace, each at the place the game gives it.

#### Scenario: Snezhnograd's skyline stands where the game's does

- **GIVEN** the city seen from where the wiki's image of Everfrozen Earth is taken
- **WHEN** the region has loaded
- **THEN** the palace, the station, the theatre and the walls stand where the image shows them

### Requirement: Kresnik's Torch is a stone plinth, shaft and brazier with a flame in its cup

A Kresnik's Torch SHALL be a stone plinth, shaft and brazier, with its flame standing in the cup of the brazier at its rim.

#### Scenario: The flame stands in the brazier's cup

- **GIVEN** a Kresnik's Torch is generated
- **WHEN** it is shown
- **THEN** the flame stands in the cup of the brazier at its rim

### Requirement: The torch is not shown in the world before a settlement places it

A Kresnik's Torch SHALL NOT be shown in the world until a settlement places one.

#### Scenario: No torch appears in Snezhnaya yet

- **GIVEN** the world is set in Snezhnaya
- **WHEN** the player explores the region
- **THEN** no Kresnik's Torch appears

### Requirement: The torch's light does not reach the scene yet

A Kresnik's Torch SHALL NOT light the scene around it until its light is built.

#### Scenario: A torch in the scene does not light its surroundings

- **GIVEN** a Kresnik's Torch stands in the scene
- **WHEN** the scene is lit
- **THEN** the torch's light does not reach its surroundings

## Open

- [ ] **The Kresnik's Torch is a stone plinth, shaft and brazier with a flame standing in its cup** — no source yet: the game's Kresnik's Torch mesh, which `{data-root}/genshin-parity/extracted/snezhnaya/witness.json` does not name, and no cached wiki page describes the torch's shape; no file under `{data-root}/genshin-parity/extracted/snezhnaya/` names a torch or brazier
