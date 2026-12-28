## Purpose

The world's map on M, and the jumps it makes. The game's open map at full screen: one drawing of the catalogue (every area's outline, dark until it is lit, every unlocked landmark a jump lands at, and the locked ones it shows) placed on the player, north up, with each area's name, the player as a pointer, and the game's close button and zoom slider, which the map is dragged to pan and the wheel or the slider zooms. Choosing a landmark, on the map or in the keyboard's jump list, fades the world to the loading screen, places the character at the landmark's arrival facing its turn, and fades back in.

## Requirements

### Requirement: M opens the full-screen map

M SHALL open the full-screen map over the held world, hiding the HUD, and M, Escape or the map's close button SHALL close it.

#### Scenario: Opening the map

- **WHEN** the player presses M
- **THEN** the full-screen map opens and the HUD is hidden

#### Scenario: Closing the map

- **WHEN** the player presses Escape while the map is open
- **THEN** the map closes back to the world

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

### Requirement: Pan and zoom

Dragging SHALL pan the map by the metres its pixels cover, and the wheel and the zoom slider SHALL zoom it on a logarithmic track between the map's view limits.

#### Scenario: Drag pans the view

- **WHEN** the player drags the map
- **THEN** the view moves by the metres the drag covers at the shown zoom

#### Scenario: A press stays within the drag threshold

- **WHEN** the pointer moves no farther than the drag threshold during a press
- **THEN** the view stays still

#### Scenario: A second pointer touches the map

- **GIVEN** a pointer is already down on the map
- **WHEN** another pointer presses, moves or cancels
- **THEN** the view stays under the first pointer's control

#### Scenario: A second pointer touches the zoom slider

- **GIVEN** a pointer holding the zoom slider
- **WHEN** another pointer presses, moves or cancels on the slider
- **THEN** only the first pointer can change the zoom or finish the slide

#### Scenario: A drag loses capture before release

- **GIVEN** a pointer dragging the map or its zoom slider
- **WHEN** the surface loses capture before the pointer is released
- **THEN** further movement has no effect and the next press is available

#### Scenario: Wheel zooms

- **WHEN** the player turns the wheel on the map
- **THEN** the view zooms by one notch along the track

#### Scenario: Drag does not choose a landmark

- **WHEN** a drag travels beyond the drag threshold and ends on a landmark
- **THEN** that landmark is not chosen

### Requirement: Choosing a landmark jumps the character

Choosing a landmark on the map or in the jump list SHALL cover the screen with the loading screen, place the character at the landmark's arrival facing its turn, and uncover the world once the land there has loaded or failed to. Each trip SHALL start at zero progress.

#### Scenario: Jump to a statue

- **WHEN** the player chooses a statue on the map
- **THEN** the loading screen covers the view, the character is placed at the statue's arrival facing its turn, and the screen lifts

#### Scenario: Cross-region jump

- **WHEN** the region a jump lands in has not loaded
- **THEN** the loading screen holds until it has, its marks lit as it loads

#### Scenario: A second trip starts at zero before the loading screen covers the view

- **GIVEN** the previous trip finished at 100% progress
- **WHEN** another trip starts, even to the same destination
- **THEN** the new loading screen reports zero progress as it appears

#### Scenario: Another trip starts before the screen leaves

- **GIVEN** the previous destination settled and the loading screen still covers the view
- **WHEN** another trip starts in the same update, even to the same destination
- **THEN** the next frame places the character without waiting for another entrance
- **AND** progress follows the new destination from the following frame

#### Scenario: A trip starts after the loading screen has begun to leave

- **WHEN** a trip starts after the previous screen begins to fade out
- **THEN** the character waits for the screen to cover the view again before moving

### Requirement: The loading screen shows the land jumped to

A jump's loading screen SHALL draw the emblem of the area it lands in and one of that area's tips in the reader's language, by the game's own tables, and SHALL be pale by day and dark by night. A jump to an area with no screen of its own SHALL show the marks alone.

#### Scenario: The loading screen shows the land's emblem, its tip and how far it has loaded

- **WHEN** a jump lands in an area the game gives a loading screen
- **THEN** the screen shows that area's emblem, one of its tips and the marks lit by how much has loaded

#### Scenario: A jump to land with no screen of its own shows its marks alone

- **WHEN** a jump lands in an area the game gives no loading screen
- **THEN** the screen shows the seven marks and no emblem or tip

### Requirement: Jump list for the keyboard and screen readers

The jump list SHALL be visually hidden and reachable by keyboard and screen readers, each landmark a button named by its area and kind, grouped under its region's name.

#### Scenario: Keyboard reaches a jump

- **WHEN** a keyboard user moves through the map's jump list
- **THEN** each landmark is a button named by its area and kind, grouped by region

### Requirement: Every region's landmarks read once

The map SHALL offer the jump landmarks of every region, and a region whose data fails to load SHALL be logged and left off the map.

#### Scenario: Region fails to load

- **WHEN** a region's data fails to load
- **THEN** the failure is logged and that region's landmarks are left off the map

### Requirement: Only statues, waypoints and domain entrances are jump landmarks

Only Statues of The Seven, Statues of the New Moon, Teleport Waypoints and domain entrances SHALL be jump landmarks, and a tree SHALL never be a jump.

#### Scenario: Tree in a region

- **WHEN** a tree is in a region's data
- **THEN** it is not offered as a jump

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

#### Scenario: Landmark data changes while the panel is open

- **GIVEN** a selected destination
- **WHEN** the map receives updated landmark records
- **THEN** its panel uses the current lock state and confirmation uses the current arrival
- **AND** if the destination disappears the panel closes and stays closed until another selection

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

#### Scenario: A hidden pin is opened by its location

- **GIVEN** a saved pin whose mark is hidden by the domain filter
- **WHEN** the player selects the same location to the metre and confirms without editing
- **THEN** the saved pin keeps its name and icon
