## ADDED Requirements

### Requirement: The Genshin page shows the Genshin world

The Genshin page SHALL show the Genshin world, with no voxel option offered.

#### Scenario: The Genshin page opens the Genshin world

- **GIVEN** the reader opens the Genshin page
- **WHEN** the page loads
- **THEN** the Genshin world is shown
- **AND** no voxel world or voxel option is offered

### Requirement: The bundle ships no game asset, and game assets download once at startup

The app's bundle and its own server SHALL ship no model, texture, sound or image file taken from the game. Game assets SHALL reach the reader only by a download from the published containers at the startup loading screen, and the world's own geometry and textures SHALL be generated from parameters and procedural nodes.

#### Scenario: A built bundle holds no game file

- **GIVEN** the app is built for production
- **WHEN** its bundle is inspected
- **THEN** it holds no model, texture, sound or image file taken from the game

#### Scenario: The app's server serves no game asset

- **GIVEN** the app is deployed
- **WHEN** a visitor requests the files the world draws from
- **THEN** the app's server serves no file taken from the game

#### Scenario: The world's geometry is generated rather than loaded

- **GIVEN** the world is shown
- **WHEN** a region is drawn
- **THEN** its geometry is generated in the app from parameters
- **AND** its textures are procedural

### Requirement: Characters are drawn only from HoYoverse's official models, downloaded before the world shows

A character SHALL be drawn only from an official HoYoverse model, which the startup loading screen downloads from the published packs before the world shows.

#### Scenario: Missing pack stops the loading and draws no capsule

- **GIVEN** the character's pack is missing or could not be downloaded after its attempts
- **WHEN** the loading stops
- **THEN** the failure is shown
- **AND** no capsule is drawn in its place

### Requirement: A region is laid out from the game's own terrain

Each region SHALL be laid out from the game's own terrain tiles and streaming records, and fitted against the game's own exports.

#### Scenario: A region's layout matches its game's terrain

- **GIVEN** a region has been rebuilt from its game data
- **WHEN** the player views the region from its reference camera
- **THEN** its layout matches the game's reference of that view

### Requirement: A pass is accepted only by its score

A recreation pass SHALL be accepted only when its frame scores within its gate against the game's references.

#### Scenario: A pass is accepted when its frame scores within its gate

- **GIVEN** a pass's frame has been scored against its game references
- **WHEN** the score is within the pass's gate
- **THEN** the pass is accepted and frozen

#### Scenario: A frame outside its gate is not accepted

- **GIVEN** a pass's frame has been scored against its game references
- **WHEN** the score misses the pass's gate
- **THEN** the pass is not accepted
- **AND** the pass stays open for another round

### Requirement: The world's frame cost follows what the camera sees

The world's per-frame cost SHALL depend on what the camera can see, and SHALL NOT grow with the size of the whole continent.

#### Scenario: Regions out of view do not raise the frame cost

- **GIVEN** the camera views a fixed area of the world
- **WHEN** further regions lie beyond the camera's view
- **THEN** the frame cost of the view does not change

#### Scenario: A still sky keeps the weather's tint and flash as the per-frame write draws them

- **GIVEN** a frame whose game minute, light target and weather layers did not change
- **WHEN** the sky's write is skipped on that frame
- **THEN** the weather's tint and the lightning flash read the same as if the write had run

### Requirement: The world is single-player with no payment or branding

The Genshin world SHALL show only the reader's own world, with no other player present, no payment offered and no HoYoverse branding in its chrome.

#### Scenario: Another player is not shown in the world

- **GIVEN** the reader is in the Genshin world
- **WHEN** the reader looks across the world
- **THEN** no other player is shown

#### Scenario: The world's chrome shows no payment or HoYoverse mark

- **GIVEN** the reader is in the Genshin world
- **WHEN** the reader views the world's interface
- **THEN** no payment is offered
- **AND** no HoYoverse branding is shown
