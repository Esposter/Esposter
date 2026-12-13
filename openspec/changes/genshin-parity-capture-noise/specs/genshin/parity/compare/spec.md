## ADDED Requirements

### Requirement: A Scene Capture Repeats Across Runs

A scene's parity capture SHALL differ from a repeat of the same code by under a tenth of the scene's bound.

#### Scenario: the WorldScreen capture repeats across runs of unchanged code

- **GIVEN** a build whose code has not changed since its baseline was written
- **WHEN** five consecutive captures of the WorldScreen are compared with one another
- **THEN** every pair differs by under a tenth of the WorldScreen's bound
