## ADDED Requirements

### Requirement: Converted Poses

A pose converted from a clip SHALL put the character's feet and hands within the motion pass's bound of where the clip records them.

#### Scenario: a converted pose puts the feet and hands where the clip does

- **GIVEN** a clip the conversion was not fitted on
- **WHEN** each of its frames is converted
- **THEN** every foot and hand lands within the bound of the clip's own goal

### Requirement: Locomotion Motion

A character's model SHALL play its standing, walking, running and sprinting motion matching the game's own clips as its body moves.

#### Scenario: the Traveler's walk cycle plays while it walks

- **GIVEN** the Traveler standing in the world
- **WHEN** the Traveler starts walking
- **THEN** the walk motion plays

#### Scenario: the Traveler's standing motion plays while it is still

- **GIVEN** the Traveler walking in the world
- **WHEN** the Traveler stops
- **THEN** the standing motion plays

### Requirement: Combat Motion

A character's model SHALL play the motion of the action its kit is taking, for the time the action takes.

#### Scenario: each normal attack hit plays its own motion

- **GIVEN** a character partway through its normal attack string
- **WHEN** the next hit starts
- **THEN** that hit's motion plays

#### Scenario: a plunge plays its start, its fall and its strike

- **GIVEN** a character high above the ground
- **WHEN** it attacks and falls to the ground
- **THEN** the plunge's start, fall and strike motions play in turn

### Requirement: Every Character's Motion

Each playable character SHALL move by its own clips, and play its idle shows when left standing.

#### Scenario: a character moves by its own clips

- **GIVEN** a character with a clip set of its own is the active one
- **WHEN** it runs
- **THEN** its own run motion plays

#### Scenario: a character left standing plays its idle show

- **GIVEN** the active character standing with no input
- **WHEN** it has stood long enough
- **THEN** one of its idle shows plays, then its standing motion again

### Requirement: Motion Coverage

A motion of a character that once played SHALL NOT stop playing without the check failing.

#### Scenario: a motion that stops playing fails the coverage check

- **GIVEN** the record says a character's motion plays
- **WHEN** nothing picks that motion any more
- **THEN** the coverage check fails and names it

### Requirement: Character Scale

A character's model SHALL stand at the height of the game's own model of that character.

#### Scenario: the Traveler's model stands at its game model's height

- **GIVEN** the Traveler standing in the world
- **WHEN** the Traveler's height is compared with the game's model of the Traveler
- **THEN** the two heights agree

### Requirement: Terms Shown Beside The Character

The Character screen SHALL show the terms and credit of the character it shows beside that character, once the character's model is loaded.

#### Scenario: a chosen character's terms show beside it

- **GIVEN** the Character screen open on a character whose model is loaded
- **WHEN** the player views that character
- **THEN** the model's terms and credit are shown beside it, without a button to press
