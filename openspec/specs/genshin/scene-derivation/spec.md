# genshin/scene-derivation Specification

## Purpose

How a 3D scene is re-derived from the game's own assets, inside the recreation passes that order its unknowns. Each piece of information is sorted as exact, fieldless or on screen only and answered by the most exact query the data allows, never by a search over the frame. The witness render draws the exports through our own engine (`packages/genshin-world/parity/screens.ts`), so each stand-in is measured against the game's own data, and each is closed by the least representation that closes it: an exact value, a fitted generator or a richer kit. An open-world region is first laid out with every object at its exact place as a stand-in, then rebuilt one object at a time, each fitted against its own export.

## Requirements

### Requirement: Each piece of scene information is classed before it is derived

Each piece of a scene's information SHALL be classed as exact, fieldless or on screen only before it is derived, and SHALL be derived by the most exact query the data allows (see the open list).

#### Scenario: A value held in the export is written exactly

- **GIVEN** the game's export holds a value as a number or a pixel
- **WHEN** the scene's information is classed
- **THEN** the value is classed as exact
- **AND** it is written into the scene's data as read

#### Scenario: A setting no shape in the data names is measured off captures

- **GIVEN** a setting is held by the game but named by nothing in the export
- **WHEN** the scene's information is classed
- **THEN** the setting is classed as fieldless
- **AND** it is measured off the captures over what is exact

### Requirement: No unknown is settled by a search over the frame

A scene's unknowns SHALL NOT be settled by searching over the score of a frame, and a camera pose SHALL be solved from landmarks in closed form and refined on edges (see the open list).

#### Scenario: A camera pose is solved from landmarks

- **GIVEN** a reference frame has camera landmarks visible
- **WHEN** the camera is needed
- **THEN** the pose is solved from the landmarks rather than found by a grid of poses
- **AND** it is refined on the stone's silhouette edges

### Requirement: A scene is inventoried before anything is built

A scene SHALL be inventoried, listing every object, material, texture and script spawn it draws, before any stand-in is built for it.

#### Scenario: The inventory lists everything the game draws

- **GIVEN** a scene is to be re-derived
- **WHEN** the inventory is taken
- **THEN** every renderer, material, texture slot and script spawn the scene uses is listed
- **AND** no stand-in is built until the inventory is complete

### Requirement: Each loss is priced in its pass and the largest is closed first

Each loss inside a pass SHALL be priced by the frame error it could recover, and the largest SHALL be closed first, while an earlier pass SHALL be frozen before a later one begins.

#### Scenario: The largest loss in a pass is worked first

- **GIVEN** a pass has several losses
- **WHEN** the next loss is chosen
- **THEN** the loss that recovers the most frame error is chosen

#### Scenario: A later pass waits for the earlier pass to freeze

- **GIVEN** an earlier pass has not yet met its measure
- **WHEN** work is chosen
- **THEN** no later pass begins (see the open list)

### Requirement: A loss is closed by the least representation that closes it

A loss SHALL be closed by the least representation that closes it: an exact value first, then a fitted generator, and a richer kit only when neither reaches the reference's noise (see the open list).

#### Scenario: An exact value closes a loss when one suffices

- **GIVEN** a loss can be closed by a value the export holds
- **WHEN** the representation is chosen
- **THEN** the exact value is used

#### Scenario: A richer kit is added only when no generator reaches the noise

- **GIVEN** no fitted generator reaches the reference's noise
- **WHEN** the representation is chosen
- **THEN** the kit grows the parameters that close the loss

### Requirement: A representation is judged at the reference cameras

A representation SHALL be judged by its pass's measure at the reference cameras, never by how it looks in isolation (see the open list).

#### Scenario: A texture that looks different close up costs nothing at distance

- **GIVEN** a stone texture differs visibly up close
- **WHEN** the pass's measure is taken at the reference camera's distance
- **THEN** the texture is accepted if its cost at that distance is within the noise

### Requirement: Each layer of a reference is scored on its own

Each layer of a reference SHALL be scored on its own, so that a change is judged where it lands.

#### Scenario: A change is judged on the layer it changes

- **GIVEN** a change alters one layer of a scene
- **WHEN** the scene is scored
- **THEN** that layer's own shape, tone and detail scores show the change
- **AND** the other layers' scores are unchanged

### Requirement: An open-world region is laid out first and each object rebuilt once

An open-world region SHALL be laid out with every object at its exact place, and then each object SHALL be rebuilt one at a time against its own export until its gap is within the reference's noise (see the open list).

#### Scenario: A building the game assembles as it runs stands as its parts

- **GIVEN** a placement's prefab holds no mesh and names a group of parts instead
- **WHEN** the region is laid out
- **THEN** each part stands where the group places it, turned and scaled with the group's own placement

#### Scenario: Objects are rebuilt one at a time

- **GIVEN** a region is laid out with every object as a stand-in
- **WHEN** the largest object gap is worked
- **THEN** that object is rebuilt and fitted against its own export (see the open list)

#### Scenario: Light and sky are calibrated only after every object is within noise

- **GIVEN** some object's gap is still beyond the reference's noise
- **WHEN** the frame is calibrated
- **THEN** the light, haze and sky are not yet calibrated (see the open list)

### Requirement: A region stands in the state a player first finds it in

A region SHALL be laid out in the one state its world is in by default. What an event or a quest's later step stands there SHALL be left out, and so SHALL what such a state takes away be kept.

#### Scenario: A chunk set aside for a scene tag's other state places nothing

- **GIVEN** a place the game changes for a festival
- **WHEN** its region is laid out
- **THEN** what always stands there and what stands outside the festival are placed, and the festival's own props are not

### Requirement: Nothing of the game's files is bundled into the product

The product SHALL NOT commit, build, upload or deploy any file, format or data of the game, except the game text slices ([game data formats](../game-data-formats/spec.md)), the hosted game data the world reads by key, the official character packs, which the browser downloads from a public container, and the reference screenshots committed to git ([parity references](../parity/references/spec.md)). Its bundle SHALL hold only its own shaders, geometry, fitted data and game text slices.

#### Scenario: A deployed bundle holds no game data beyond the carried exceptions

- **GIVEN** the product is built and deployed
- **WHEN** its bundle is inspected
- **THEN** it holds only the product's own shaders, generated geometry and fitted data, and the game text slices
- **AND** it holds no other file or data taken from the game

#### Scenario: The witness render does not ship

- **GIVEN** the product is built
- **WHEN** its contents are inspected
- **THEN** the witness render page is not among them

### Requirement: A region's ground is published only once it holds its gate

A region's ground SHALL be published only when its fit holds the bar set for it at its centre and its landmarks stand within the gate.

#### Scenario: A ground missing its gate is not published

- **GIVEN** a region's fitted ground exceeds the bar at its centre
- **WHEN** the fit is published
- **THEN** the ground is not published

#### Scenario: A landmark moving more than the gate fails the fit

- **GIVEN** a landmark's ground would move by more than five centimetres
- **WHEN** the fit is checked
- **THEN** the fit fails and the ground is not published (see the open list)

## Open

- [ ] **The classing of each piece, the least-representation order and the reference-camera judgement** — no source yet: no recorded run sorts a piece into exact, fieldless or on-screen-only, walks the loss order, or judges the reference camera beyond each reference's own measure.
- [ ] **Each object of a region is rebuilt once, one stand-in at a time** — no source yet: no recorded run replaces a stand-in with its own object pass one at a time; a run of the `rank` command (`scripts/src/services/genshinParity/commands/rankCommand.ts`) printing each rebuild's gap in turn would settle it.
- [ ] **A landmark moving more than five centimetres fails the fit** — no source yet: the five-centimetre gate was not found in `fitGroundPieces.ts` or `fitGroundPiece.ts` in this pass.
