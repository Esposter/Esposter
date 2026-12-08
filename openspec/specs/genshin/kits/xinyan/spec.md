## Purpose

Xinyan's kit as built, with Sweeping Fervor's shield that steps up by the enemies it strikes and Riff Revolution's DoT hits, and what is left of her constellations.

## Requirements

### Requirement: Blunt strikes and charged attack

Xinyan's normal attack SHALL be four blunt strikes, followed by a two-hit charged attack, a collision and two plunges.

#### Scenario: Normal attack lands four blunt strikes

- **WHEN** the player strikes with Xinyan's normal attack
- **THEN** four blunt strikes land in order

#### Scenario: Charged attack lands two hits

- **WHEN** the player uses Xinyan's charged attack
- **THEN** it lands two hits

### Requirement: Sweeping Fervor shield

Xinyan's skill SHALL set a shield at its press when none stands, and the shield SHALL step up to Lead-In at two enemies struck and to Rave at three.

#### Scenario: Press sets the shield

- **WHEN** the player presses Xinyan's skill with no shield standing
- **THEN** a shield is set

#### Scenario: Hit steps the shield up

- **WHEN** Sweeping Fervor's hit strikes two enemies
- **THEN** the shield steps up to Lead-In
- **AND** when it strikes three enemies the shield reaches Rave

#### Scenario: Breaking the shield ends its level

- **WHEN** the shield breaks
- **THEN** its level goes with it, back to 1 as gcsim resets it on a break (`{cache-root}/gcsim-v2.47.2/internal/characters/xinyan/shield.go` line 36)

#### Scenario: Ascension 1 lowers each threshold

- **GIVEN** Xinyan is at Ascension 1
- **WHEN** Sweeping Fervor's hit strikes enemies
- **THEN** each level is reached one enemy sooner

### Requirement: Rave's Pyro DoT

While the shield stands at Rave, Xinyan's Pyro DoT SHALL strike every 2 seconds.

#### Scenario: DoT ticks at Rave

- **GIVEN** the shield stands at Rave
- **WHEN** 2 seconds pass
- **THEN** the Pyro DoT strikes again

### Requirement: Riff Revolution

Xinyan's burst SHALL deal a Physical hit and then seven Pyro DoT hits.

#### Scenario: Burst hits and DoT

- **WHEN** the player casts Xinyan's burst
- **THEN** its Physical hit lands
- **AND** seven Pyro hits follow over time

### Requirement: Ascension 4 Physical DMG for the shielded team

From Ascension 4, every deployed member SHALL deal 15% more Physical DMG while Sweeping Fervor's shield stands.

#### Scenario: Ascension 4 raises the shielded team's Physical DMG

- **GIVEN** Xinyan has reached Ascension 4
- **WHEN** Sweeping Fervor sets her shield
- **THEN** every deployed member deals 15% more Physical DMG while the shield stands
- **AND** the bonus ends as the shield breaks

### Requirement: Constellation 1 Normal Attack SPD

From Constellation 1, a CRIT hit of hers SHALL give her 12% Normal Attack SPD for 5 seconds, and no further CRIT hit SHALL start it again until 5 seconds have passed.

#### Scenario: a CRIT hit raises her Normal Attack SPD

- **GIVEN** Xinyan has Constellation 1
- **WHEN** one of her hits lands as a CRIT
- **THEN** her Normal Attack SPD is 12% higher for 5 seconds

#### Scenario: a CRIT hit inside the 5 seconds starts nothing new

- **GIVEN** Xinyan has Constellation 1 and a CRIT hit raised her Normal Attack SPD 2 seconds ago
- **WHEN** another of her hits lands as a CRIT
- **THEN** no new bonus starts, and the first one still ends 5 seconds after its CRIT hit

### Requirement: Constellation 2 Riff Revolution

From Constellation 2, Riff Revolution SHALL set Sweeping Fervor's shield at Rave as it is cast, give Xinyan 100% CRIT Rate for its Physical hit, and add two Pyro pulses to its DoT.

#### Scenario: Constellation 2 sets Rave's shield as the burst is cast

- **GIVEN** Xinyan has Constellation 2
- **WHEN** the player casts Riff Revolution
- **THEN** the shield stands at Rave, and two Pyro pulses follow the seven DoT hits

#### Scenario: Constellation 2 raises her CRIT Rate for the Physical hit

- **GIVEN** Xinyan has Constellation 2
- **WHEN** the player casts Riff Revolution
- **THEN** her CRIT Rate is 100% higher until the Physical hit has landed

### Requirement: Constellation 4 Physical RES cut

From Constellation 4, a hit of Sweeping Fervor SHALL cut the Physical RES of each enemy it strikes by 15% for 12 seconds.

#### Scenario: a Sweeping Fervor hit cuts Physical RES

- **GIVEN** Xinyan has Constellation 4
- **WHEN** Sweeping Fervor's hit strikes an enemy
- **THEN** that enemy's Physical RES is 15% lower for 12 seconds

### Requirement: Constellation 6 Charged Attack

From Constellation 6, Xinyan's Charged Attacks SHALL cost 30% less stamina, and each of their hits SHALL gain 50% of her DEF as ATK, scaled by the hit's multiplier as her ATK is.

#### Scenario: a Charged Attack costs 30% less stamina

- **GIVEN** Xinyan has Constellation 6
- **WHEN** the player starts her charged attack
- **THEN** it costs 30% less stamina

#### Scenario: a Charged Attack hit gains half her DEF as ATK

- **GIVEN** Xinyan has Constellation 6
- **WHEN** her charged attack strikes
- **THEN** each hit gains 50% of her DEF as ATK, scaled by its multiplier

### Requirement: Unbuilt effects

Xinyan's Constellation 1 Charged Attack SPD SHALL NOT take effect.

#### Scenario: a Charged Attack is not sped up

- **GIVEN** Xinyan has Constellation 1 and a CRIT hit has raised her Normal Attack SPD
- **WHEN** the player uses her charged attack
- **THEN** the charged attack's speed is not raised
