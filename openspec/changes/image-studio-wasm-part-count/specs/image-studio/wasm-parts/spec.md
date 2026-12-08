## ADDED Requirements

### Requirement: The page refuses a partial runtime

The page SHALL NOT load the runtime's wasm from a lock that names fewer parts than the runtime is cut into, and SHALL treat the model as not ready instead.

#### Scenario: The page refuses a partial runtime

- **GIVEN** the committed lock names only the first of the runtime's wasm parts
- **WHEN** the page reads the model's session files
- **THEN** the page reports no session files
- **AND** no part of the runtime is joined
