## Purpose

Kokomi's kit as built: three strikes, a charged attack, Bake-Kurage's ripples and heal field, and Nereid's Ascension with its Ceremonial Garment stance, with her passives, Constellation 1's Hydro hit, Constellation 4's garment speed and energy, and Constellation 6 built, and Constellation 2 not built.

## Requirements

### Requirement: Kokomi's strikes and charged attack

Kokomi's three strikes and her charged attack SHALL each land their hits on the enemies within reach.

#### Scenario: Normal attack strikes in sequence

- **WHEN** the player uses normal attack three times in a row
- **THEN** the three strikes land in order on the enemies within reach

#### Scenario: Charged attack lands

- **WHEN** the player uses the charged attack
- **THEN** its hits land on the enemies within reach

### Requirement: Bake-Kurage's ripples and heal field

Kokomi's elemental skill SHALL summon Bake-Kurage, which sends seven ripples and leaves a field that heals the active character from her Max HP while it stands within the field's circle, lasting 12 seconds on a 20-second cooldown.

#### Scenario: Active character heals within the field

- **GIVEN** the active character stands within Bake-Kurage's circle
- **WHEN** the field ticks
- **THEN** the active character is healed from Kokomi's Max HP

#### Scenario: Skill refused during cooldown

- **GIVEN** Bake-Kurage is on its 20-second cooldown
- **WHEN** the player presses the skill
- **THEN** the press is not used

### Requirement: Nereid's Ascension and the Ceremonial Garment

Kokomi's burst SHALL deal damage equal to a share of her Max HP and SHALL start the Ceremonial Garment, which lasts ten seconds.

#### Scenario: Burst starts the garment

- **WHEN** the player casts Nereid's Ascension
- **THEN** the burst deals damage equal to her Max HP share
- **AND** the Ceremonial Garment begins for ten seconds

#### Scenario: Swap ends the garment

- **GIVEN** the Ceremonial Garment is standing
- **WHEN** Kokomi leaves the field
- **THEN** the garment ends

### Requirement: Ceremonial Garment bonuses and heals

While the Ceremonial Garment stands, Kokomi's normal attacks, charged attack and Bake-Kurage SHALL deal extra damage from her Max HP, and her normal and charged attacks SHALL heal the party on each enemy they strike.

#### Scenario: Attacks heal the party while the garment stands

- **GIVEN** the Ceremonial Garment is standing
- **WHEN** a normal attack or charged attack strikes an enemy
- **THEN** the party is healed by a share of Kokomi's Max HP and a flat amount

### Requirement: Constellation 4's garment speed and energy

While Kokomi wears the Ceremonial Garment at Constellation 4, her Normal Attack SPD SHALL be raised by 10%, and each garment normal attack that hits an enemy SHALL restore 0.8 energy to her, once every 0.2 seconds.

#### Scenario: Garment normal attack restores energy at Constellation 4

- **GIVEN** Kokomi has Constellation 4 and the Ceremonial Garment stands
- **WHEN** her garment normal attack hits an enemy
- **THEN** she gains 0.8 energy
- **AND** another hit within 0.2 seconds gives none

#### Scenario: Garment raises Normal Attack SPD at Constellation 4

- **GIVEN** Kokomi has Constellation 4 and the Ceremonial Garment stands
- **WHEN** her Normal Attack SPD is read
- **THEN** it is raised by 10%

#### Scenario: No garment, no speed

- **GIVEN** Kokomi has Constellation 4 and no Ceremonial Garment stands
- **WHEN** her Normal Attack SPD is read
- **THEN** it is not raised

#### Scenario: Constellation 3 changes nothing

- **GIVEN** Kokomi has Constellation 3 and the Ceremonial Garment stands
- **WHEN** her Normal Attack SPD is read
- **THEN** it is not raised

### Requirement: Kokomi's plunge timing

Kokomi's plunge attacks SHALL land half a second after they start, provisionally.

#### Scenario: Plunge lands at half a second

- **WHEN** the player starts a plunge attack
- **THEN** the plunge lands half a second after it starts

### Requirement: Constellation 1's Hydro hit after the garment's combo

From Constellation 1, the garment's final normal attack of the combo SHALL add a Hydro hit of 30% of Kokomi's Max HP in a circle of 1.2 metres about her, while the Ceremonial Garment stands.

#### Scenario: The final garment attack adds a Hydro hit

- **GIVEN** Kokomi has Constellation 1 and the Ceremonial Garment stands
- **WHEN** her final normal attack of the combo strikes
- **THEN** a Hydro hit of 30% of her Max HP lands in a circle of 1.2 metres about her

#### Scenario: Earlier garment attacks add nothing

- **GIVEN** Kokomi has Constellation 1 and the Ceremonial Garment stands
- **WHEN** her first or second normal attack of the combo strikes
- **THEN** no extra Hydro hit lands

#### Scenario: No garment, no hit

- **GIVEN** Kokomi has Constellation 1 and no Ceremonial Garment stands
- **WHEN** her final normal attack of the combo strikes
- **THEN** no extra Hydro hit lands

### Requirement: Constellation 6's Hydro DMG Bonus

From Constellation 6, a Normal or Charged Attack's heal by Kokomi on a member at 80% or more of its Max HP, a member at maximum HP included, SHALL give her a 40% Hydro DMG Bonus on her Hydro strikes for four seconds from the heal. A heal that no normal or charged attack of hers makes, or one on a member below 80%, SHALL NOT give it.

#### Scenario: A garment attack heals a member at 80% HP

- **GIVEN** Kokomi has Constellation 6 and dons the garment
- **WHEN** her Normal Attack heals a member at 80% HP
- **THEN** her Hydro strikes deal 40% more DMG for four seconds

#### Scenario: A heal below 80% HP gives nothing

- **GIVEN** Kokomi has Constellation 6
- **WHEN** her Charged Attack heals a member at 79% HP
- **THEN** her Hydro strikes deal no more DMG

### Requirement: Unbuilt effects

Kokomi's Constellation 2 SHALL NOT take effect.

#### Scenario: Constellation 2 does nothing

- **GIVEN** Kokomi has Constellation 2 unlocked
- **WHEN** the player fights with Kokomi
- **THEN** Constellation 2 has no effect
