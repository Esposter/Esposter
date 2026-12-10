## MODIFIED Requirements

### Requirement: Constellation 6 resets the skill's cooldown on a second plunge

At Constellation 6, while Bane of All Evil stands, the second hit of one Plunge Attack on an enemy by Xiao SHALL reset his skill's cooldown, and plunge hits SHALL count for nothing for 1.2 seconds after it. Hits from separate Plunge Attacks SHALL NOT add up, and a collision during a fall SHALL NOT count.

#### Scenario: The second plunge hit resets the skill's cooldown

- **GIVEN** Xiao is at Constellation 6 and Bane of All Evil stands
- **WHEN** his plunge hits two enemies
- **THEN** his skill's cooldown is reset to none

#### Scenario: Plunge hits in the 1.2 seconds after a reset count for nothing

- **GIVEN** a plunge reset Xiao's skill's cooldown less than 1.2 seconds ago
- **WHEN** his plunge hits two more enemies
- **THEN** his skill's cooldown is not reset again

#### Scenario: Hits from separate plunges do not add up

- **GIVEN** Xiao is at Constellation 6 and Bane of All Evil stands
- **WHEN** one plunge hits one enemy and a later plunge hits another
- **THEN** his skill's cooldown is not reset

#### Scenario: A collision during a fall does not count

- **GIVEN** Xiao is at Constellation 6 and Bane of All Evil stands
- **WHEN** his collisions during a fall hit two enemies, and the plunge that follows hits one
- **THEN** his skill's cooldown is not reset
