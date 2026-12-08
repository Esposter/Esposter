## Purpose

Escoffier's kit as built: her three normal attacks, charged attack, low, high and collision plunges, Low-Temperature Cooking with its Frosty Parfait ticks and Surging Blade, Scoring Cuts with its heal, Rehab Diet from Ascension 1, her Cryo and Hydro RES shred from Ascension 4, and Constellations 1 and 4. Constellations 2 and 6 are not built.

## Requirements

### Requirement: Basic attacks

Escoffier's normal attacks SHALL be three strikes, a charged attack costing 25 stamina, a low plunge, a high plunge and a collision attack.

#### Scenario: Strike chain plays three strikes in order

- **GIVEN** Escoffier is the character on the field
- **WHEN** the player presses the attack button repeatedly
- **THEN** her three strikes play in order

### Requirement: Airborne plunge timings

Escoffier's plunges SHALL play as airborne moves, the low plunge landing at 41 frames of a 76-frame animation, the high plunge at 43 frames of 77, and the collision attack at 35 frames.

#### Scenario: The low plunge lands at 41 frames

- **GIVEN** Escoffier is in the air
- **WHEN** the player plunges low
- **THEN** the plunge lands at 41 frames of its 76-frame animation

### Requirement: Poise from strikes, charged attack and collision

Escoffier's normal attacks, charged attack and collision attack SHALL deal poise: 47.95, 44.27 and 34.11 for the normal attacks, 120 for the charged attack and 25 for the collision.

#### Scenario: A normal attack deals its poise

- **GIVEN** Escoffier is the character on the field
- **WHEN** one of her normal attacks hits an enemy
- **THEN** the enemy takes the poise for that strike

### Requirement: Low-Temperature Cooking and Frosty Parfait

Low-Temperature Cooking SHALL summon Frosty Parfait, whose 21 ticks strike the primary target 5 frames after each tick, and it SHALL cool for 15 seconds before it can be pressed again.

#### Scenario: The Frosty Parfait ticks strike the primary target

- **GIVEN** Escoffier is the character on the field
- **WHEN** the player presses Low-Temperature Cooking
- **THEN** Frosty Parfait's 21 ticks strike the primary target, each 5 frames after its tick

#### Scenario: A press during the cooldown does nothing

- **GIVEN** Low-Temperature Cooking was pressed less than 15 seconds ago
- **WHEN** the player presses it again
- **THEN** it does not cast

### Requirement: Surging Blade interval

Low-Temperature Cooking SHALL check its 10-second Surging Blade interval at 83 frames after the press, and queue Surging Blade to strike there only when the interval is not running at that frame.

#### Scenario: Surging Blade is queued when the interval is clear

- **GIVEN** the Surging Blade interval is not running at 83 frames after the press
- **WHEN** the player presses Low-Temperature Cooking
- **THEN** Surging Blade strikes at 83 frames and the interval starts at 83 frames

#### Scenario: Surging Blade is not queued during the interval

- **GIVEN** the Surging Blade interval is running at 83 frames after the press
- **WHEN** the player presses Low-Temperature Cooking
- **THEN** no Surging Blade is queued

### Requirement: Scoring Cuts heal

Scoring Cuts SHALL heal the active character once from its field, and it SHALL cost 60 energy and cool for 15 seconds before it can be cast again.

#### Scenario: Scoring Cuts heals the active character

- **GIVEN** Escoffier has 60 energy
- **WHEN** the player casts Scoring Cuts
- **THEN** the active character is healed once by the field

#### Scenario: Scoring Cuts is refused without enough energy

- **GIVEN** Escoffier has less than 60 energy
- **WHEN** the player casts Scoring Cuts
- **THEN** it does not cast

#### Scenario: An ATK buff put on her after the cast raises Scoring Cuts' heal

- **GIVEN** Escoffier casts Scoring Cuts
- **AND** an ATK buff is put on her before the field's tick
- **WHEN** the tick lands
- **THEN** the active character is healed for the share of her ATK with the buff on her

### Requirement: Rehab Diet from Ascension 1

From Ascension 1, Scoring Cuts SHALL also start Rehab Diet, a field of nine heals for the active character.

#### Scenario: Rehab Diet heals nine times

- **GIVEN** Escoffier is at Ascension 1
- **WHEN** Scoring Cuts is cast
- **THEN** Rehab Diet heals the active character nine times, starting 157 frames after the cast and every 58.5 frames after that, each heal at 1.3824 times Escoffier's ATK

#### Scenario: An ATK buff put on her between Rehab Diet's heals raises the later ones

- **GIVEN** Rehab Diet has healed the active character once at Ascension 1
- **WHEN** an ATK buff is put on her before the next heal falls
- **THEN** that heal is larger than the one before it

### Requirement: Constellation 1 gives Cryo strikes 60% CRIT DMG while her window is open

From Constellation 1, on Ascension 4 with a team of only Cryo and Hydro members, Escoffier's skill and burst SHALL open a 15-second window in which each deployed member's Cryo strikes gain 60% CRIT DMG.

#### Scenario: Casting the skill opens the window

- **GIVEN** Escoffier has Constellation 1 and Ascension 4, and her team holds only Cryo and Hydro members
- **WHEN** the player presses Low-Temperature Cooking
- **THEN** the window opens for 15 seconds

#### Scenario: A Cryo strike gains CRIT DMG while the window is open

- **GIVEN** the window is open
- **WHEN** a deployed member's Cryo strike lands
- **THEN** the strike has 60% more CRIT DMG

#### Scenario: A non-Cryo strike gains no CRIT DMG

- **GIVEN** the window is open
- **WHEN** a deployed member's Hydro strike lands
- **THEN** the strike gains no CRIT DMG from Constellation 1

### Requirement: Constellation 4 adds Rehab Diet ticks and Energy

From Constellation 4, Rehab Diet SHALL have six more ticks, and each tick SHALL roll against Escoffier's CRIT Rate for one more heal of her ATK, at most seven to a Rehab Diet, restoring 2 Energy for each roll that succeeds.

#### Scenario: Rehab Diet ticks fifteen times at Constellation 4

- **GIVEN** Escoffier is at Constellation 4 and Ascension 1
- **WHEN** Scoring Cuts is cast
- **THEN** Rehab Diet ticks fifteen times

#### Scenario: A tick that rolls under her CRIT Rate adds a heal and Energy

- **GIVEN** Escoffier is at Constellation 4 and fewer than seven extra heals have been added to the running Rehab Diet
- **WHEN** a Rehab Diet tick rolls at or under her CRIT Rate
- **THEN** the tick heals the active character for one more share of her ATK
- **AND** Escoffier gains 2 Energy

#### Scenario: Extra heals stop at seven

- **GIVEN** seven extra heals have been added to the running Rehab Diet
- **WHEN** a later tick falls
- **THEN** no further extra heal is added

### Requirement: Unbuilt effects

Constellations 2 and 6 SHALL NOT take effect.

#### Scenario: Constellation 2 changes nothing

- **GIVEN** Escoffier has Constellation 2 and Frosty Parfait holds
- **WHEN** another member's Cryo normal attack hits an enemy
- **THEN** the hit gains no damage from Constellation 2

#### Scenario: Constellation 6 adds no Frozen Parfait strike

- **GIVEN** Escoffier has Constellation 6 and Frosty Parfait holds
- **WHEN** the active character's normal attack hits an enemy
- **THEN** no Special-Grade Frozen Parfait strike is queued by Constellation 6
