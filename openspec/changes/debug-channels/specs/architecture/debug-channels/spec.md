## ADDED Requirements

### Requirement: Each debug channel is declared once with a default

A debug channel SHALL be declared once, as an entry with a title and a default, and the store, the query parser and the panel SHALL read that entry rather than keep a copy.

#### Scenario: A new channel is one entry

- **GIVEN** the channel map
- **WHEN** a channel is added as an entry
- **THEN** the store, the `?debug=` query and the panel include it
- **AND** none of them is edited

#### Scenario: An undeclared channel is refused

- **GIVEN** a `?debug=` query naming a channel the map does not declare
- **WHEN** the page loads
- **THEN** that name is ignored
- **AND** the declared channels it names are still switched on

### Requirement: Debug state is read through the store

Code that behaves differently under debug SHALL read the channel's state from the debug store, and SHALL NOT read the build environment itself.

#### Scenario: A channel is switched without a rebuild

- **GIVEN** the game running with a channel off
- **WHEN** the channel is switched on through the query or the panel
- **THEN** its visualiser draws at once
- **AND** the choice is still on after a reload

### Requirement: A production build exposes no channel

A production build SHALL answer every channel as off, whatever choice is stored.

#### Scenario: A stored choice does not light a production build

- **GIVEN** a stored choice with the collision channel on
- **WHEN** the game loads in a production build
- **THEN** the collision channel is off
- **AND** no debug panel is offered

### Requirement: Visualisers draw, and gameplay code does not branch on debug

A debug drawing SHALL be made by a visualiser that reads one channel, and gameplay code SHALL expose the data it draws without knowing whether it is drawn.

#### Scenario: A data layer is drawn only by its visualiser

- **GIVEN** the collision layer, which holds gameplay data
- **WHEN** its channel is off
- **THEN** the layer is not drawn
- **AND** when the channel is on, its visualiser draws it over the map
