## ADDED Requirements

### Requirement: The map fills the screen and its marks stand upright

The open map SHALL reach every edge of the screen, and each mark SHALL stand upright whichever way the drawing is turned.

#### Scenario: A mark stands upright on the turned map

- **WHEN** the map draws a waypoint
- **THEN** its pin points down the screen at the waypoint's place

#### Scenario: The map reaches every edge of the screen

- **WHEN** the map is open
- **THEN** its drawing covers the whole screen

### Requirement: The map shows what is still locked

The map SHALL draw an area not yet lit in the dark with the statue that lights it, and a lit area's locked landmarks as locked.

#### Scenario: A new player's map shows where the statues stand

- **GIVEN** a player who has unlocked nothing
- **WHEN** the map opens
- **THEN** every area is drawn in the dark
- **AND** its statues are marked as locked

#### Scenario: A locked waypoint names itself and offers no Teleport

- **GIVEN** a locked waypoint in a lit area
- **WHEN** it is chosen on the map
- **THEN** its panel names it
- **AND** offers no Teleport

### Requirement: The map draws the land

The map SHALL draw the land of each lit area, from the world's own ground.

#### Scenario: The land is drawn under a lit area

- **GIVEN** an area a statue has lit
- **WHEN** the map is open over it
- **THEN** its land is drawn inside its outline

### Requirement: The map narrows and moves to what is looked for

The map SHALL show domains alone when asked, move to a region the player chooses, and offer each landmark where several stand under one press.

#### Scenario: Domains only hides the other marks

- **GIVEN** a map with a waypoint and a domain
- **WHEN** the domains switch is turned on
- **THEN** the domain is marked and the waypoint is not

#### Scenario: Choosing a region moves the map to it

- **WHEN** a region is chosen from the map's list
- **THEN** the map is centred on that region

#### Scenario: Landmarks that stand together are each offered

- **GIVEN** two landmarks whose marks overlap
- **WHEN** they are pressed
- **THEN** both are offered by name

### Requirement: The minimap is the map

The minimap SHALL draw the world turned the way the map does.

#### Scenario: The minimap and the map agree which way is north

- **GIVEN** a waypoint above the character on the map
- **WHEN** the minimap draws it
- **THEN** it stands above the character there too

### Requirement: A jump lands on the game's floor

A jump SHALL land at the height the game lands at where something is built, and on the ground elsewhere.

#### Scenario: A jump into a city lands on its street

- **GIVEN** a waypoint on a street that stands above the ground
- **WHEN** the character jumps to it
- **THEN** the character stands on the street

### Requirement: Pins are the player's own

A pin a player places on the map SHALL be kept until the player removes it.

#### Scenario: A pin is kept with the player's progress

- **GIVEN** a pin placed on the map
- **WHEN** the world is opened again
- **THEN** the pin stands where it was placed

## MODIFIED Requirements

### Requirement: Map drawing placed on the player

The map SHALL draw every area's outline and the landmarks north up, centred on the player when it opens, with the player's arrow at the player's place and each lit area's name at the middle of its outline.

#### Scenario: Map shows the player's place

- **WHEN** the map is open
- **THEN** the drawing is placed north up with the player's arrow on the player

#### Scenario: Blank area

- **WHEN** an area has no unlocked landmark standing in it
- **THEN** the area is dark on the map and has no name

#### Scenario: A player out of view is pointed to from the edge

- **GIVEN** a map dragged away from the player
- **WHEN** the player's place leaves the view
- **THEN** their arrow is held at the view's edge, pointing to them
- **AND** pressing it brings the view back
