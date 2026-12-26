## ADDED Requirements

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
