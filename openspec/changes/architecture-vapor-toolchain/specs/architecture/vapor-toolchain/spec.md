## ADDED Requirements

### Requirement: Vapor Interop

The app SHALL render a Vapor component inside its virtual-DOM root and a virtual-DOM component inside a Vapor component.

#### Scenario: a Vapor component renders inside the virtual-DOM root

- **GIVEN** a component marked as Vapor that renders text from a prop
- **WHEN** a virtual-DOM component renders it with a value
- **THEN** the page holds the value as the Vapor component's text

#### Scenario: a virtual-DOM component renders inside a Vapor component

- **GIVEN** a component marked as Vapor that renders a virtual-DOM component in its template
- **WHEN** the Vapor component is rendered with a value for the child
- **THEN** the page holds the child's own markup with the value

### Requirement: Vapor-Only Syntax Check

A component marked as Vapor SHALL fail lint when it uses a per-element lifecycle event, which Vapor does not support.

#### Scenario: a per-element lifecycle event in a Vapor component fails lint

- **GIVEN** a component marked as Vapor with an element listening to a per-element mounted event
- **WHEN** the component is linted
- **THEN** lint reports the event as unsupported in Vapor

#### Scenario: a per-element lifecycle event in a virtual-DOM component passes lint

- **GIVEN** a component not marked as Vapor with an element listening to a per-element mounted event
- **WHEN** the component is linted
- **THEN** lint reports nothing for the event
