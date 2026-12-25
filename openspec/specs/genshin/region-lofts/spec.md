## Purpose

A region drawn from the game's own placements: its buildings, streets, viaducts, lamps, furnishings, rocks and cliffs, each as simple lofted shapes fitted to the game's own part and standing at every place the game stands it. Snezhnaya is the first region drawn this way.

## Requirements

### Requirement: Every part stands where the game places it

A region with a lofts record SHALL draw each of its parts at every place the game places that part, at the game's position, turn and scale.

#### Scenario: Every place of a part stands on the one shape

- **GIVEN** a part the game places twice
- **WHEN** the region is drawn
- **THEN** the same shape stands at both places

#### Scenario: A place whose part is missing is an error

- **GIVEN** a record that places a part it holds no shape for
- **WHEN** the record is read
- **THEN** the region fails to load rather than leaving the part out

### Requirement: An opening in a part stays open

A shape SHALL draw only the faces that lie on the game's part, so a doorway or an arch in the part is one the player can walk through.

#### Scenario: The opening of an arch is left open

- **GIVEN** a wall with an arch through it
- **WHEN** its shape is fitted
- **THEN** no face stands in the arch
- **AND** the wall over the arch is drawn

### Requirement: The player and the camera meet the parts

The body and the camera SHALL be stopped by a drawn part as they are by a landmark, wherever the part is turned, scaled or mirrored.

#### Scenario: A body beside a turned part is pushed clear of it

- **GIVEN** a part turned a quarter about the upright
- **WHEN** the body overlaps it
- **THEN** the body is pushed out of the part where it stands

### Requirement: Parts are drawn only while their region is in reach

A region's parts SHALL be drawn and collided with while the region is in reach, and SHALL be neither once it is out of reach.

#### Scenario: A region gone out of reach is no longer drawn or met

- **GIVEN** a region whose parts are drawn
- **WHEN** it goes out of reach
- **THEN** its parts are gone from the scene
- **AND** nothing of them stops the body or the camera
