## ADDED Requirements

### Requirement: A component's script binds each prop it reads, never its whole props object

A component's script SHALL NOT bind its whole props object to a name, so that each prop the script reads is bound by its own destructure of `defineProps`.

#### Scenario: a component binds its props object to a name

- **GIVEN** a component whose script assigns the result of `defineProps` to a name
- **WHEN** lint runs
- **THEN** the lint reports the assignment
- **AND** the finding names the destructure to write instead

#### Scenario: a component destructures the props it reads

- **GIVEN** a component whose script reads a prop through a destructure of `defineProps`
- **WHEN** lint runs
- **THEN** the lint reports nothing for the component

#### Scenario: a component that only its template reads leaves its props unbound

- **GIVEN** a component whose script calls `defineProps` with no binding, because its template alone reads the props
- **WHEN** lint runs
- **THEN** the lint reports nothing for the component

#### Scenario: a component forwards its whole props object to a native element

- **GIVEN** a component whose props object is spread onto a native element as a whole
- **WHEN** its binding carries a disable directive naming the pass-through and its kind
- **THEN** the lint reports nothing for that binding
