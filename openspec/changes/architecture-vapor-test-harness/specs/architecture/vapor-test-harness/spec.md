## ADDED Requirements

### Requirement: Mode-Independent Component Tests

A component test SHALL pass unchanged against the virtual-DOM compilation and the Vapor compilation of the same component.

#### Scenario: a component test passes against both compilations of one component

- **GIVEN** one component with typed props, an emitted event and a slot, compiled for the virtual DOM and for Vapor
- **WHEN** the same test mounts each compilation, clicks its button and reads its text
- **THEN** both runs pass with the same assertions

### Requirement: Instance Reads Are Banned In Component Tests

A component test SHALL NOT read a mounted component's instance through the wrapper's instance proxy.

#### Scenario: a component test reading a wrapper instance fails lint

- **GIVEN** a component test that emits a child event through the child wrapper's instance proxy
- **WHEN** the test file is linted
- **THEN** lint reports the instance read as banned

#### Scenario: a component test driving the DOM passes lint

- **GIVEN** a component test that clicks an element and reads its text
- **WHEN** the test file is linted
- **THEN** lint reports nothing
