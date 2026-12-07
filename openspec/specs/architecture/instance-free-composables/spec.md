# architecture/instance-free-composables Specification

## Purpose

A composable owns its teardown, its mount hook and its parent's attributes without reading the component instance, so it behaves the same in a component of either rendering mode.

## Requirements

### Requirement: Scope-Owned Subscription Teardown

A subscription SHALL stop and clean up when the effect scope that owns it stops, whether it was established inside the setup frame or after an await.

#### Scenario: a subscription established after an await is torn down with its owner

- **GIVEN** a subscription established after an await with the scope captured in the setup frame
- **WHEN** the owner unmounts
- **THEN** the subscription runs its cleanup exactly once

#### Scenario: a subscription handed a scope removes its listeners when that scope stops

- **GIVEN** a subscription established outside any scope and handed an effect scope
- **WHEN** the handed scope stops
- **THEN** the offline and online listeners are removed

### Requirement: Mount-Gated Subscription Start

A subscription SHALL start once its owner has mounted, and SHALL start at once when the owner had already mounted when the subscription was established.

#### Scenario: a subscription waits for its owner to mount

- **GIVEN** a subscription established in the setup frame before the owner mounts
- **WHEN** the owner mounts
- **THEN** the subscription starts its callback once

#### Scenario: a subscription established after its owner mounted starts at once

- **GIVEN** an owner that has mounted
- **WHEN** a subscription is established after an await with the owner's captured context
- **THEN** the subscription starts its callback once

### Requirement: Data Reads Register Hooks Before Awaiting

A data-reading composable SHALL register its mount hook before its first await, and SHALL stop its session watch with the owner's effect scope.

#### Scenario: a signed-out reader reads local data once mounted

- **GIVEN** a reader whose session resolves with no signed-in user
- **WHEN** the owner mounts
- **THEN** the local reader runs once

#### Scenario: a signed-in reader reads from the session without waiting for mount

- **GIVEN** a reader whose session resolves with a signed-in user
- **WHEN** the session resolves
- **THEN** the account reader runs once with the user id

#### Scenario: a failed read is alerted and not thrown

- **GIVEN** a reader whose local read rejects
- **WHEN** the owner mounts
- **THEN** an error alert is created and nothing is thrown

#### Scenario: the session watch stops with its owner

- **GIVEN** a reader whose session watch is running
- **WHEN** the owner unmounts
- **THEN** a later session change runs no reader

### Requirement: Game Object Events From The Parent's Attributes

A game object SHALL listen only to the events its parent passed as attributes, read through the attributes API.

#### Scenario: a game object listens only to the events its parent passed

- **GIVEN** a game object whose parent passed a click listener and no other
- **WHEN** the game object is initialized
- **THEN** only the click event is wired to it

#### Scenario: a game object with no passed events is left non-interactive

- **GIVEN** a game object whose parent passed no event listener
- **WHEN** the game object is initialized
- **THEN** the game object is not made interactive
