## ADDED Requirements

### Requirement: A game fact is read from the published data

A value the game's own data holds — a coefficient, an id, a name's text id, a flag — SHALL be read from its published record, and SHALL NOT be held by hand in the source beside it.

#### Scenario: A level coefficient is read from its published record

- **GIVEN** the level coefficient records are published
- **WHEN** combat computes a character's or an enemy's level multiplier
- **THEN** it reads the multiplier from the published record
- **AND** no table in the source holds the coefficient
