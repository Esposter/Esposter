## Purpose

The soft light a region hangs in its air at night: the glow round its lamps and up its walls, and the lit mist over its streets and round its palace, each where the game places it. Snezhnaya is the first region that has any.

## Requirements

### Requirement: Every halo hangs where the game places it

A region with a halos record SHALL draw each soft disc of light at the game's place, turn and size, once where the game's data places the same disc twice.

#### Scenario: Draws a halo as one quad round its place

- **GIVEN** a halo at a place
- **WHEN** the region is drawn
- **THEN** one disc is spread round that place

#### Scenario: Turns a halo that stands as it is placed, and never one that faces the camera

- **GIVEN** two halos turned alike, one of which faces the camera
- **WHEN** they are drawn
- **THEN** only the other keeps its turn

### Requirement: A lamp's halo glows in the lamp's light

A halo round lit parts SHALL take the colour of their light, and a halo wide enough to be lit air SHALL glow in the haze's own colour.

#### Scenario: Gives lit air no colour of its own

- **GIVEN** a disc far wider than a lamp's light
- **WHEN** its colour is read
- **THEN** it has none, and is drawn in the haze's

### Requirement: Each kind of halo is drawn by its own material

A region's halos SHALL be drawn by the material the game draws each in: whether it adds its light or covers what is behind it, whether it turns to the camera, and the distances and depth it fades over. A halo whose material states its strength SHALL shine at that strength.

#### Scenario: A disc blended over what is behind it covers it

- **GIVEN** a glow material that blends over what is behind it
- **WHEN** its halos' material is read
- **THEN** they cover what is behind them

#### Scenario: A disc seen between two distances turns to the camera

- **GIVEN** the material of the great disc over a palace
- **WHEN** its halos' material is read
- **THEN** it fades out past its far distance and faces the camera

#### Scenario: Lights a halo as strongly as its material states

- **GIVEN** a halo whose material states a strength
- **WHEN** it is drawn
- **THEN** it shines at that strength

### Requirement: Lit air is seen from outside it

A disc of lit air SHALL not be seen by a camera that stands within its radius, and SHALL come into sight as the camera leaves it.

#### Scenario: Holds how wide lit air is

- **GIVEN** a disc of lit air
- **WHEN** it is drawn
- **THEN** its material is given its radius to fade it by

### Requirement: A wide halo is no brighter than a narrow one

Of the halos whose material states no strength, one in the colour of lit parts that is wider than a lamp's own SHALL be fainter by as much as it is wider, and lit air SHALL glow at one strength whatever its width.

#### Scenario: Lights a wide halo no more than a narrow one

- **GIVEN** a halo twice as wide as a lamp's, whose material states no strength
- **WHEN** it is drawn
- **THEN** it is half as strong

#### Scenario: Lights lit air alike at any width

- **GIVEN** two discs of lit air whose materials state no strength, one twice as wide as the other
- **WHEN** they are drawn
- **THEN** they are equally strong
