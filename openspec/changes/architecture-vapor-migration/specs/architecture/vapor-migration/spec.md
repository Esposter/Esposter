## ADDED Requirements

### Requirement: Vapor Is Switched By An Option And Never By A Component

A component SHALL compile as Vapor only when its package's or the app's option says so, and no single-file component in the repository SHALL name vapor as an attribute of its script block.

#### Scenario: a component that names vapor on its script block fails the scan

- **GIVEN** a tracked `.vue` file whose script block names `vapor` as an attribute
- **WHEN** the repository scan of `.vue` files runs
- **THEN** the scan fails and names that file

#### Scenario: a package switches its components to Vapor with one option

- **GIVEN** a package whose Vize options set `vapor` to true
- **WHEN** its components compile
- **THEN** each component compiles as Vapor with no marker on its script block

#### Scenario: the scan passes when no component names vapor

- **GIVEN** every tracked `.vue` file leaves `vapor` off its script block
- **WHEN** the repository scan runs
- **THEN** the scan reports no file

### Requirement: The App Installs Vue's Interop Plugin On The Client

The app SHALL install Vue's interop plugin on the client, so that a Vapor component renders inside a virtual-DOM tree and a virtual-DOM component renders inside a Vapor app.

#### Scenario: a Vapor component renders inside a virtual-DOM tree

- **GIVEN** a Vapor component mounted inside a virtual-DOM component
- **WHEN** the tree renders
- **THEN** the Vapor component's element appears in the output

#### Scenario: a virtual-DOM component renders inside a Vapor app

- **GIVEN** a virtual-DOM component placed inside a Vapor app's root
- **WHEN** the app mounts
- **THEN** the virtual-DOM component's element appears in the container

#### Scenario: a Vapor component fails to render without the interop plugin

- **GIVEN** a Vapor component mounted inside a virtual-DOM tree with no interop plugin installed
- **WHEN** the tree renders
- **THEN** the mount throws a type error, since the renderer finds no Vapor interface for the component, so the plugin is what makes the mount work

### Requirement: The Vue Pin Is The 3.6 Release Candidate

The catalog SHALL pin the Vue runtime and its compiler core to the 3.6 release candidate, and the workspace SHALL report no unmet peer on the Vue runtime against it.

#### Scenario: the catalog pins the Vue release candidate

- **GIVEN** the catalog's `vue` entry
- **WHEN** the lockfile is installed
- **THEN** the resolved `vue` is the 3.6 release candidate and its caret keeps a stable 3.6.0 in range

#### Scenario: the peer check reports no Vue peer issue

- **GIVEN** the installed workspace on the 3.6 release candidate
- **WHEN** the repository's peer check runs
- **THEN** it reports no unmet peer on `vue`

### Requirement: A Vapor-Only App Drops The Virtual-DOM Renderer From Its Client Bundle

When an app declares itself Vapor-only, its client bundle SHALL contain no virtual-DOM renderer, and the build SHALL fail when one is present, so that the declared mode is checked and not assumed.

#### Scenario: the bundle check fails on a build that still renders the renderer

- **GIVEN** a client build whose chunks render the virtual-DOM renderer's module
- **WHEN** the bundle check reads the build's module graph
- **THEN** the check fails and names the renderer module

#### Scenario: the bundle check passes on a Vapor-only build

- **GIVEN** a client build of a Vapor-only toy app that renders no virtual-DOM renderer module
- **WHEN** the bundle check reads the build's module graph
- **THEN** the check passes

#### Scenario: an interop build is allowed the renderer

- **GIVEN** an app whose declared mode is interop
- **WHEN** the bundle check reads its client build
- **THEN** the check accepts the renderer and the build passes

### Requirement: A Package Goes Vapor Only When Every Gate Passes

A package SHALL switch to Vapor only when its measured gates all pass, and a missed gate SHALL stop the switch with the measured numbers written in the design.

#### Scenario: the pilot lands when every gate passes

- **GIVEN** the pilot package with its option on
- **WHEN** its bundle size, render benchmark, package tests and interop boundary are measured against the option off
- **THEN** the switch lands with each measured number recorded in the design

#### Scenario: a missed gate stops the pilot with its numbers recorded

- **GIVEN** the pilot package with its option on and one gate missed
- **WHEN** the gate is read
- **THEN** the option is turned off again and the design records the missed number and its reason

### Requirement: Upstream Gaps Are Recorded As Todos

A workaround for a Vue or Nuxt behaviour that upstream does not yet provide SHALL name its gap in a todo that links the upstream issue or release that removes it, so the workaround is found and removed when that link resolves.

#### Scenario: a workaround for an upstream gap names the gap in a todo

- **GIVEN** a workaround in the repository that stands in for a behaviour upstream does not yet provide
- **WHEN** the workaround's code is read
- **THEN** it carries an `@TODO` line linking the upstream issue or release that removes it

### Requirement: The App Reaches Vapor-Only

The app SHALL reach a Vapor-only client bundle, in which every part it ships compiles as Vapor or is a blocker named in the inventory, and the Vapor-only bundle check SHALL be its done gate. No part of the app SHALL keep the virtual DOM without a row in that inventory.

#### Scenario: the app's client bundle passes the Vapor-only check

- **GIVEN** the app declares `vapor-only` as its render mode
- **WHEN** its client build runs the bundle check
- **THEN** the check passes and the build exits 0

#### Scenario: every blocker names an owner and a link

- **GIVEN** the blocker inventory in the design
- **WHEN** each row is read
- **THEN** the row names an owner and either an upstream link or the no-issue form

#### Scenario: a part that keeps the virtual DOM is inventoried

- **GIVEN** a package or app part that still compiles to the virtual DOM
- **WHEN** the change is read
- **THEN** the part has a row in the inventory, and a linked `@TODO` where its blocker is upstream

#### Scenario: the app's option is measured, not switched

- **GIVEN** the app's single-file components on Vapor by one app-level option, with the interop plugin installed
- **WHEN** the change is read before the owner decides
- **THEN** the measured gates are recorded in the design and the option is off in the tree
