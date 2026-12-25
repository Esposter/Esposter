## Purpose

A screen is a component folder with its fixture, placed in its section, so the parity page and the visual suite find it without a list to keep.

## Requirements

### Requirement: Each screen is a component folder beside its fixture in its game section

Each screen SHALL be a component folder in its game section, kept beside its fixture, its browser tests and its images.

#### Scenario: Screen located by its name

- **GIVEN** a screen named by its path
- **WHEN** the screen is located
- **THEN** it sits in its section's folder
- **AND** its fixture, its browser tests and its images sit beside it

### Requirement: A screen with a fixture appears on the parity page and in the visual suite without a list

A screen with a fixture SHALL appear on the parity page and in the visual suite, with no separate list to maintain.

#### Scenario: New fixture added

- **GIVEN** a new screen is given a fixture
- **WHEN** the parity page and the visual suite are next run
- **THEN** the screen appears on both
- **AND** no list has been edited to make it appear

### Requirement: A fixture's variants are held as states of their screen

A fixture's variants SHALL each be held as a further state of their screen, with an image of their own.

#### Scenario: Variant held

- **GIVEN** a screen whose fixture names variants
- **WHEN** the visual suite runs
- **THEN** each variant is held as a state of that screen

### Requirement: A motion-only screen is shot but kept out of the suite

A screen whose fixture marks it motion-only SHALL be shot on the parity page and SHALL be kept out of the visual suite.

#### Scenario: Motion-only screen

- **GIVEN** a 3D scene whose fixture marks it motion-only
- **WHEN** the parity page and the visual suite run
- **THEN** the scene is shot on the parity page
- **AND** the scene is not held in the visual suite

### Requirement: A screen scales to the window's smaller side

A screen SHALL draw inside a frame scaled by the window's smaller side, as the game scales its interface.

#### Scenario: Window narrower than 16 by 9

- **GIVEN** a window narrower than 16 by 9
- **WHEN** a screen is drawn in it
- **THEN** its text fits within the boxes laid out for it (see Open)

### Requirement: A screen draws no heading element

A screen SHALL draw no heading element, so that a host page's heading styles do not reach into it.

#### Scenario: Screen hosted in a page with heading styles

- **GIVEN** a screen hosted in a page whose heading styles would otherwise apply
- **WHEN** the screen is drawn
- **THEN** its headings are drawn as paragraphs marked as headings
- **AND** the host page's heading styles do not change them

### Requirement: The opening shows the game's first screens in turn and owns every handoff

The game's opening SHALL show its first screens in turn, and SHALL own every handoff between them.

#### Scenario: Opening played

- **GIVEN** the opening is started
- **WHEN** it plays through
- **THEN** the splashes, the login screen and the startup screen are shown in turn
- **AND** each handoff between them follows its own timing

### Requirement: Every element a screen draws is one the game shows

Every element a Genshin screen draws SHALL be one the game shows, and its owning spec SHALL cite the game's reference for it: a recording, a capture, or the game's own UI tree or text. An element the game does not show SHALL NOT be drawn, not even disabled. An element with no reference yet SHALL NOT be built, and its spec's Open row SHALL name the reference sought.

#### Scenario: A component no reference holds fails the check

- **GIVEN** a component under a genshin package's components folder draws an element of its own
- **WHEN** no referenced parity screen reaches it, no spec names it beside its reference, and no ledger row covers its folder
- **THEN** the workspace test fails, naming the component

#### Scenario: A piece drawn inside a referenced screen is held by that screen's reference

- **GIVEN** a component a referenced parity screen imports, directly or through the components it imports
- **WHEN** the workspace test runs
- **THEN** the component is held by that screen's reference and is not named

### Requirement: Every screen folder has a fixture or is named pending

Every component folder named `Screen` SHALL either carry a fixture with a reference entry or appear in the pending list of screens awaiting a reference.

#### Scenario: Screen folder with a fixture and a reference

- **GIVEN** a `Screen` folder with a fixture and a reference entry
- **WHEN** the coverage test runs
- **THEN** the screen is covered and is not listed as pending

#### Scenario: Screen folder with neither a fixture nor a pending entry

- **GIVEN** a `Screen` folder with no fixture and no pending entry
- **WHEN** the coverage test runs
- **THEN** the run fails and names the folder

### Requirement: Every subscreen names a reference of its own

Every subscreen SHALL name a reference of its own, or a pending entry stating why it has none, and a subscreen that borrows another's reference is not covered.

#### Scenario: Variant with its own reference

- **GIVEN** a fixture variant with a reference entry whose `variant` field names that variant
- **WHEN** the reference test runs
- **THEN** the variant is covered

### Requirement: A screen gains its fixture only once its reference is recorded

A fixture SHALL exist only for a screen with a reference entry, so the first render of a screen is already compared against the game.

#### Scenario: Fixture added without a reference

- **GIVEN** a fixture whose screen has no reference entry
- **WHEN** the reference test runs
- **THEN** the run fails and names the screen

## Open

- [ ] **A window narrower than 16 by 9 keeps its text inside its boxes** — no source yet: no test or screenshot of a narrow window is cited for the scaling.
