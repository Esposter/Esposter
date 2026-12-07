# architecture/instance-free-component-tests Specification

## Purpose

A component test drives and reads a component through its DOM and never through the wrapper's instance proxy, so the same test passes against a component of either rendering mode.

## Requirements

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
