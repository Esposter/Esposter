## Purpose

The soft light a region hangs in its air at night: the glow round its lamps and up its walls, and the lit mist over its streets and round its palace, and the rays that slant through its halls, each where the game places it. Snezhnaya is the first region that has any.

## Requirements

### Requirement: Every halo hangs where the game places it

A region with a halos record SHALL draw each soft disc and ray of light at the game's place, turn and size, once where the game's data places the same one twice.

#### Scenario: Draws a halo as one quad round its place

- **GIVEN** a halo at a place
- **WHEN** the region is drawn
- **THEN** one disc is spread round that place

#### Scenario: Turns a halo that stands as it is placed, and never one that faces the camera

- **GIVEN** two halos turned alike, one of which faces the camera
- **WHEN** they are drawn
- **THEN** only the other keeps its turn

#### Scenario: Draws a ray as two sheets that cross along it, hung from its head and narrowing toward it

- **GIVEN** a ray at a place
- **WHEN** the region is drawn
- **THEN** two sheets cross along it, from its foot up to that place
- **AND** each is narrower at the ray's head than at its foot

### Requirement: A halo shines in the light the game sets for it

Each halo SHALL take the colour, the strength, the share of the fog and the fades the game sets for that disc alone, and never those of the lamps or walls round it. A disc whose colour runs through the day SHALL take its midnight's.

#### Scenario: A disc's light and its fades are its material's own

- **GIVEN** a disc drawn in a material holding what the game sets for it
- **WHEN** its light is read
- **THEN** its colour, its strength and each fade are those values

#### Scenario: Lights and fades each halo of a kind by its own measure

- **GIVEN** two halos of one kind with different lights and fades
- **WHEN** they are drawn together
- **THEN** each keeps its own

#### Scenario: A disc whose colour runs through the day is lit in its midnight's

- **GIVEN** a disc whose material names a ramp of colours through the day
- **WHEN** its light is read
- **THEN** its colour is multiplied by the ramp's midnight

### Requirement: Each halo is drawn as its kind is

A region's halos SHALL be drawn by the kind the game draws each in: whether it adds its light or covers what is behind it, whether it turns to the camera, and whether it goes out past a distance.

#### Scenario: Draws halos of every kind together, each as its own kind is

- **GIVEN** a disc that covers what is behind it and one that turns to the camera and goes out past a distance
- **WHEN** they are drawn
- **THEN** each keeps its own kind's measures

#### Scenario: A disc blended over what is behind it covers it

- **GIVEN** a glow material that blends over what is behind it
- **WHEN** its halos' material is read
- **THEN** they cover what is behind them

#### Scenario: A disc seen between two distances turns to the camera

- **GIVEN** the material of the great disc over a palace
- **WHEN** its halos' material is read
- **THEN** it fades out past its far distance and faces the camera

#### Scenario: A ray's light is its even light, its streaks and its ramp, each by its own measure

- **GIVEN** the material of a ray
- **WHEN** its halos' material is read
- **THEN** it holds how strongly the even light and the streaks show, how often the streaks repeat and where the ramp starts and ends

### Requirement: A halo fades only as its material says

A halo SHALL fade as it is seen edge on only where its material has a soft edge.

#### Scenario: A disc whose material has no soft edge never fades edge on

- **GIVEN** a disc whose material holds the measure of a soft edge and has none
- **WHEN** its light is read
- **THEN** it does not fade edge on
