## Purpose

Debug visualisation is switched by named channels declared once, read through one store, and drawn by code that exists only to draw them — the standard that keeps debug mode from becoming an environment check in every system.

## Requirements

### Requirement: Each debug channel is declared once

A debug channel SHALL be declared once, as a member of the `DebugChannel` set, and the store and the query parser SHALL read that set rather than keep a list of their own.

#### Scenario: A new channel is one member

- **GIVEN** the set of debug channels
- **WHEN** a channel is added as a member
- **THEN** the store and the `?debug=` query accept it
- **AND** neither is edited

#### Scenario: An undeclared channel is refused

- **GIVEN** a `?debug=` query naming a channel the set does not declare
- **WHEN** the page loads
- **THEN** that name is ignored
- **AND** the declared channels it names are still switched on

### Requirement: Debug state is read through the store

Code that behaves differently under debug SHALL read the channel's state from the debug store, and SHALL NOT ask the build environment itself.

#### Scenario: A channel is switched without a rebuild

- **GIVEN** the game running with a channel off
- **WHEN** the page is loaded with the channel named in `?debug=`
- **THEN** its visualiser draws
- **AND** the choice is still on after a reload with no query

#### Scenario: An empty query switches every channel off

- **GIVEN** channels that are on
- **WHEN** the page is loaded with `?debug=` and no names
- **THEN** every channel is off

#### Scenario: The build is asked in one place

- **GIVEN** a game component, service or store that reads the build constant
- **WHEN** the lint pass runs
- **THEN** it reports the read
- **AND** the message names the debug store

### Requirement: A build outside development exposes no channel

A build that is not Nuxt's development SHALL answer every channel as off, whatever choice is stored.

#### Scenario: A stored choice does not light a build outside development

- **GIVEN** a stored choice with the collision channel on
- **WHEN** the game loads in a build that is not in development
- **THEN** the collision channel is off
- **AND** a `?debug=` query changes nothing that is stored

#### Scenario: A stored name the set no longer declares is dropped

- **GIVEN** a stored choice naming a channel that was removed
- **WHEN** the store answers
- **THEN** the removed name is not among the enabled channels
- **AND** the channels still declared that are stored remain on

### Requirement: Visualisers draw, and gameplay code does not branch on debug

A debug drawing SHALL be made by a visualiser that reads one channel, and gameplay code SHALL create what is drawn without knowing whether it is drawn.

#### Scenario: A data layer is drawn only by its visualiser

- **GIVEN** the collision layer, which holds gameplay data
- **WHEN** its channel is off
- **THEN** the layer is not drawn
- **AND** when the channel is on, its visualiser draws it over the map
