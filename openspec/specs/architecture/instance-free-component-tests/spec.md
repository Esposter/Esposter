# architecture/instance-free-component-tests Specification

## Purpose

A component test drives and reads a component through its DOM, event callbacks and public refs, so the same test passes against a component of either rendering mode.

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

### Requirement: Child lookups in Vue tests

Vue tests SHALL exercise children through rendered elements, event callbacks or a parent ref to an exposed API. When a renderer cannot run in the test environment, a test MAY observe the input to its module instead.

#### Scenario: Child wrapper lookups fail lint

- **GIVEN** a Vue test calling `findComponent`, `getComponent` or `findAllComponents`
- **WHEN** the test file is linted
- **THEN** each call is reported

#### Scenario: A parent reads a public ref

- **GIVEN** a test mounting a parent that reads its child's exposed element through a ref
- **WHEN** the test file is linted
- **THEN** the public ref passes lint
