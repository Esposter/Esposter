# architecture/scene-components Specification

## Purpose

How a three.js object in the Genshin world's scene attaches to the parent it is nested in, detaches with its piece, and is disposed, and how per-frame values reach it without a template.

## Requirements

### Requirement: Scene Pieces Attach To Their Parent

A scene piece SHALL render no element of its own, and SHALL attach its three.js object to the parent object it is nested in, and SHALL remove that object when it leaves the page.

#### Scenario: a scene piece attaches its object to the parent it is nested in

- **GIVEN** a scene piece nested inside a group
- **WHEN** the piece mounts
- **THEN** its object is a child of the group's object
- **AND** the piece renders no element

#### Scenario: a scene piece detaches its object when its v-if turns false

- **GIVEN** a scene piece under a `v-if` that is true
- **WHEN** the condition turns false
- **THEN** its object is no longer a child of the parent object

#### Scenario: a keyed reorder keeps every scene piece's object

- **GIVEN** keyed scene pieces in a `v-for`
- **WHEN** the list is reordered
- **THEN** each piece keeps the same object it had before the reorder

#### Scenario: a scene piece mounted with no parent object throws

- **GIVEN** a scene piece mounted with no parent object provided
- **WHEN** the piece sets up
- **THEN** setup throws a named error rather than attaching nowhere

### Requirement: Ownership Decides Disposal

A scene piece SHALL dispose only the geometries, materials and textures it created, and SHALL never dispose a resource handed to it by another owner.

#### Scenario: a scene piece disposes the resources it created when it unmounts

- **GIVEN** a scene piece that created its geometry and material
- **WHEN** the piece unmounts
- **THEN** its geometry and material are disposed exactly once

#### Scenario: a resource created after its scope has ended is disposed at once

- **GIVEN** a scene piece that has unmounted while a resource it owns was still loading
- **WHEN** the resource arrives
- **THEN** the resource is disposed at once, and nothing else would dispose it

#### Scenario: a scene piece never disposes a resource handed to it

- **GIVEN** a scene piece handed a geometry that another owner created
- **WHEN** the piece unmounts
- **THEN** that geometry is not disposed

### Requirement: Frame Values Stay Out Of Vue State

A per-frame value SHALL be written to a three.js object or a uniform in the render loop, and SHALL NOT be read by a template.

#### Scenario: a per-frame visibility flip updates no template

- **GIVEN** a scene piece whose visibility changes on a frame from its own check
- **WHEN** the visibility flips on a frame
- **THEN** the piece's object takes the new visibility, and no template re-renders

#### Scenario: a per-frame door move updates no template

- **GIVEN** the login scene's door moving on every frame
- **WHEN** the render loop runs for a number of frames
- **THEN** the door's object moves on each frame
- **AND** the login scene's template does not re-render for those frames

### Requirement: The Engine Stays Free Of Vue

The genshin-engine package SHALL depend on no Vue and no TresJS package.

#### Scenario: the engine's published dependencies name no Vue or TresJS package

- **GIVEN** the genshin-engine package manifest
- **WHEN** its dependencies and peer dependencies are read
- **THEN** no name is `vue`, a `@vue` scope or a `@tresjs` scope

### Requirement: A Converted Scene Keeps Its Captures And Frame Time

A scene converted to scene pieces SHALL keep each parity capture within the bound its screen is held to, and SHALL NOT raise its frame time. Its bundle is recorded in the bundle size record and is not a gate.

#### Scenario: a converted scene's parity captures hold to their bounds

- **GIVEN** a scene converted to scene pieces
- **WHEN** its parity captures are compared with its baselines
- **THEN** the `LoginScreen` and `PropsFixture` captures match their baselines in every colour channel
- **AND** the `WorldScreen` capture's mean difference over every colour channel is no more than 0.001 percent of full scale

#### Scenario: a converted scene's frame time is not worse

- **GIVEN** a scene converted to scene pieces
- **WHEN** its frame time is measured beside the scene before the conversion
- **THEN** the measured frame time is not higher

#### Scenario: a converted scene's bundle is recorded, not gated

- **GIVEN** a scene converted to scene pieces
- **WHEN** the build's size record is read
- **THEN** the bundle is recorded in the bundle size record, and no gate reads it

#### Scenario: a converted scene that misses a gate stops the conversion

- **GIVEN** a converted scene that fails one of its two gates
- **WHEN** the gate's result is read
- **THEN** the conversion of the remaining scenes does not start and the cause is recorded in this capability's design

### Requirement: A Piece Applies Its Transform Through Its Attach

A scene piece SHALL apply its transform props to its object through the composable that attaches it, so a piece cannot attach an object and leave its transform unapplied.

#### Scenario: a scene piece applies its transform props to its object

- **GIVEN** a scene piece given position, rotation and scale props
- **WHEN** the piece mounts, and then a prop changes
- **THEN** its object takes the props at mount and on each change, and it is the same object throughout

### Requirement: A Frame Callback Reads The Active Camera

A frame callback SHALL receive the active camera of its own canvas in its clock, so no piece reads a camera through a composable of its own.

#### Scenario: a frame callback reads the active camera of its own canvas

- **GIVEN** a scene piece whose frame callback runs on a canvas with a mounted camera
- **WHEN** the frame runs
- **THEN** the callback's clock carries that canvas's active camera

#### Scenario: a frame callback reads no camera when none is mounted

- **GIVEN** a canvas with no camera mounted
- **WHEN** the frame runs
- **THEN** the callback's camera is undefined, and the frame reports a missing camera once

### Requirement: A Late Object Attaches On Arrival

A scene piece SHALL attach an object given to it after setup when the object arrives, SHALL detach the object it replaces, and SHALL NOT attach a late arrival once the piece has already unmounted.

#### Scenario: a late-loaded object attaches when it arrives

- **GIVEN** a scene piece whose object is undefined at setup
- **WHEN** the object arrives
- **THEN** the object is a child of the parent object

#### Scenario: a load that arrives after teardown is released at once

- **GIVEN** a scene piece that has unmounted while its object was loading
- **WHEN** the object arrives
- **THEN** the object is never attached, and each resource the load created is disposed at once through the piece's own disposal

### Requirement: A Box Piece Follows Its Size

A box piece SHALL draw the size it is given, so a changed size rebuilds its geometry and disposes the geometry it replaces.

#### Scenario: a box piece rebuilds its geometry when its size changes

- **GIVEN** a box piece drawing a box of one size
- **WHEN** its width prop changes
- **THEN** its mesh draws a box of the new size, and the previous geometry is disposed exactly once

### Requirement: TresJS Leaves The Repository

The repository SHALL import no TresJS package once its last scene converts, and the tresjs-nuxt package it published SHALL resolve to no version on npm.

#### Scenario: the build and typecheck fail on an import of an uninstalled package

- **GIVEN** every scene converted to scene pieces, and no TresJS package in the manifests or the lockfile
- **WHEN** a file imports a TresJS package and the repository is built and typechecked
- **THEN** the build and the typecheck fail on that import

#### Scenario: the published tresjs-nuxt package is unpublished

- **GIVEN** the tresjs-nuxt package removed from the repository
- **WHEN** its npm listing is read
- **THEN** the registry answers that the package was unpublished

### Requirement: The Scene Layer Is A Redesign Measured Against TresJS

The scene layer SHALL be designed from the upstream audit of TresJS, SHALL expose no TresJS name, alias or adapter, and SHALL be done only when it is measurably better than the TresJS layer it replaces.

#### Scenario: the upstream audit precedes the package's API

- **GIVEN** the package's API is being designed
- **WHEN** its first export is written
- **THEN** every TresJS issue, open and closed, already has one typed verdict with its evidence in the package's upstream audit (`openspec/specs/vue-threejs-headless/upstream/design.md`)

#### Scenario: the package exposes no TresJS name

- **GIVEN** the package's exports
- **WHEN** their names are read
- **THEN** none is a TresJS export name, and no export re-exports, aliases or adapts one

#### Scenario: an audited defect fixed in the package has a regression test that fails with its fix reverted

- **GIVEN** an in-scope defect in the TresJS audit, fixed in the package
- **WHEN** its regression test runs with the fix reverted
- **THEN** the test fails, passes with the fix in place, and its title names the issue

#### Scenario: the layer is judged on parity, frame time and no TresJS import left, not on bytes

- **GIVEN** every scene converted to scene pieces
- **WHEN** the three measures are read against the TresJS build of the same scenes
- **THEN** every converted scene's parity captures hold to their bounds, the median frame time is lower in aggregate and not higher on any converted scene, and no file imports a TresJS package
