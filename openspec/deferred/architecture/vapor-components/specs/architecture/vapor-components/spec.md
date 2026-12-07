## ADDED Requirements

### Requirement: Every Component States Its Mode

Every single-file component SHALL be marked Vapor, or SHALL carry a lint directive naming why it stays in the virtual DOM.

#### Scenario: a component without a mode fails lint

- **GIVEN** a component that is neither marked Vapor nor carries a directive
- **WHEN** the component is linted
- **THEN** lint reports that the component states no mode

#### Scenario: a virtual-DOM component with a stated reason passes lint

- **GIVEN** a component not marked Vapor that carries a directive naming a custom renderer as its reason
- **WHEN** the component is linted
- **THEN** lint reports nothing

#### Scenario: a virtual-DOM component with an empty reason fails lint

- **GIVEN** a component not marked Vapor whose directive names no reason
- **WHEN** the component is linted
- **THEN** lint reports the missing reason

### Requirement: An Element Read Through A Ref Is Exposed

A Vapor component whose element a parent reads through a template ref SHALL expose that element, and a parent SHALL treat an unexposed element as absent.

#### Scenario: a parent reads the element of a Vapor child that exposes it

- **GIVEN** a Vapor child that exposes its root element
- **WHEN** the parent reads the child through a template ref
- **THEN** the parent receives the child's root element

#### Scenario: a parent reading a child with no exposed element gets none

- **GIVEN** a Vapor child that exposes nothing
- **WHEN** the parent reads the child through a template ref and asks for its element
- **THEN** the parent receives no element and the feature that needed it does nothing
