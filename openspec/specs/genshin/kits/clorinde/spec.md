## Purpose

Clorinde's kit as built, with her five strikes, her charged attack, Last Lightfall's five strikes and her plunges, and what is left of Hunter's Vigil's Night Vigil stance, her Bond of Life, her sixth constellation's crit buff and her fourth constellation's burst bonus. Constellations 1 and 2, and the Bond of Life Last Lightfall gives, are not built.

## Requirements

### Requirement: Normal attack chain

Clorinde's normal attacks SHALL be five strikes, the fourth striking three boxes in front of her and the fifth striking a single circle.

#### Scenario: Strike chain plays five strikes in order

- **GIVEN** Clorinde is the character on the field
- **WHEN** the player presses the attack button repeatedly
- **THEN** her five strikes play in order
- **AND** the fourth strike hits three boxes in front of her

### Requirement: Charged attack

Clorinde's charged attack SHALL hit a circle round her and SHALL cost 20 stamina.

#### Scenario: Charged attack hits the circle round her

- **GIVEN** Clorinde has 20 stamina
- **WHEN** the player holds the attack button to charge
- **THEN** the charged attack hits the circle round her at 38 frames, in an animation of 68 frames
- **AND** 20 stamina is spent

### Requirement: Last Lightfall strikes five times

Last Lightfall SHALL strike five times at 97, 103, 109, 115 and 121 frames of its 128-frame animation.

#### Scenario: Last Lightfall strikes five times

- **GIVEN** Clorinde has enough energy
- **WHEN** the player casts Last Lightfall
- **THEN** its five strikes land at 97, 103, 109, 115 and 121 frames

### Requirement: Last Lightfall is refused without the energy it costs

Last Lightfall SHALL be refused without the energy it costs.

#### Scenario: Last Lightfall is refused without enough energy

- **GIVEN** Clorinde has less energy than the burst costs
- **WHEN** the player casts Last Lightfall
- **THEN** it does not cast

### Requirement: Hunter's Vigil press

Pressing Hunter's Vigil SHALL play its 33-frame animation and start a 16-second cooldown, dealing no damage.

#### Scenario: Pressing Hunter's Vigil plays its animation

- **GIVEN** Clorinde is the character on the field
- **WHEN** the player presses Hunter's Vigil
- **THEN** its 33-frame animation plays and a 16-second cooldown starts
- **AND** no damage is dealt

#### Scenario: A press during the cooldown does nothing

- **GIVEN** Hunter's Vigil was pressed less than 16 seconds ago
- **WHEN** the player presses it again
- **THEN** it does not cast

### Requirement: Poise from normal attacks and plunges

Clorinde's normal attacks and plunges SHALL deal poise.

#### Scenario: A normal attack deals poise

- **GIVEN** Clorinde is the character on the field
- **WHEN** one of her normal attacks hits an enemy
- **THEN** the enemy takes that hit's poise

### Requirement: Clorinde's plunges land as their action starts

Clorinde's plunges SHALL land as their action starts.

#### Scenario: A plunge lands as its action starts

- **WHEN** the player plunges from the air
- **THEN** the plunge lands as its action starts, a provisional timing

### Requirement: Sixth constellation raises her crit after Hunter's Vigil

From her sixth constellation, Hunter's Vigil SHALL raise Clorinde's CRIT Rate by 10% and her CRIT DMG by 70% for 12 seconds.

#### Scenario: Hunter's Vigil raises her crit from the sixth constellation

- **GIVEN** Clorinde has six constellations
- **WHEN** the player uses Hunter's Vigil
- **THEN** her CRIT Rate and CRIT DMG are raised for 12 seconds

#### Scenario: Below the sixth constellation Hunter's Vigil raises no crit

- **GIVEN** Clorinde has five constellations
- **WHEN** the player uses Hunter's Vigil
- **THEN** her CRIT Rate and CRIT DMG are unchanged

### Requirement: Constellation 4 adds to her burst from her Bond of Life

From Constellation 4, Clorinde's burst SHALL gain a DMG Bonus of 2 for each share of Max HP she holds as Bond of Life, up to 200%.

#### Scenario: A burst gains 2 DMG Bonus for each share of Bond of Life

- **GIVEN** Clorinde has Constellation 4 and holds a Bond of Life share of a quarter of her Max HP
- **WHEN** her burst strikes an enemy
- **THEN** the burst gains a 50% DMG Bonus

#### Scenario: The burst's DMG Bonus from Bond of Life is capped at 200%

- **GIVEN** Clorinde has Constellation 4 and holds a Bond of Life share of 150% of her Max HP
- **WHEN** her burst strikes an enemy
- **THEN** the burst gains a 200% DMG Bonus

#### Scenario: A normal attack gains no burst bonus from Bond of Life

- **GIVEN** Clorinde has Constellation 4 and holds a Bond of Life share
- **WHEN** her normal attack strikes an enemy
- **THEN** the strike gains no DMG Bonus from Constellation 4

### Requirement: Unbuilt effects

Clorinde's Constellations 1 and 2, and the Bond of Life Last Lightfall gives, SHALL have no effect yet.

#### Scenario: Constellations 1 and 2 and Last Lightfall's Bond of Life add nothing

- **WHEN** the player fights with Clorinde while she has Constellation 1 or 2, or casts Last Lightfall
- **THEN** none of those effects take place, and the burst grants no Bond of Life
