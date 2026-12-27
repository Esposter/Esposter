## Purpose

Snezhnaya's built parts. Everfrozen Earth stands as the game places it, Snezhnograd and the Zapolyarny Palace in it, and its Kresnik's Torches stand where the official map marks them, each as the game's own lantern.

## Requirements

### Requirement: Snezhnograd stands as the game places it

Snezhnograd SHALL stand in Everfrozen Earth with its streets and the Zapolyarny Palace, each at the place the game gives it.

#### Scenario: Snezhnograd's skyline stands where the game's does

- **GIVEN** the city seen from where the wiki's image of Everfrozen Earth is taken
- **WHEN** the region has loaded
- **THEN** the palace, the station, the theatre and the walls stand where the image shows them

### Requirement: Kresnik's Torches stand where the official map marks them

A Kresnik's Torch SHALL stand on the ground at each place the official map marks one in Snezhnaya.

#### Scenario: A torch stands at each of the map's marks

- **GIVEN** the official map marks Kresnik's Torches in Snezhnaya
- **WHEN** the region has loaded
- **THEN** a torch stands on the ground at each mark

### Requirement: A Kresnik's Torch is the game's own lantern

A Kresnik's Torch SHALL be drawn as the game's own lantern, with panes that glow.

#### Scenario: A torch's panes glow at night

- **GIVEN** a Kresnik's Torch stands in Snezhnaya
- **WHEN** the player looks at it at night
- **THEN** the game's lantern is shown with its panes glowing

### Requirement: The torch's light does not reach the scene yet

A Kresnik's Torch SHALL NOT light the scene around it until its light is built.

#### Scenario: A torch in the scene does not light its surroundings

- **GIVEN** a Kresnik's Torch stands in the scene
- **WHEN** the scene is lit
- **THEN** the torch's light does not reach its surroundings
