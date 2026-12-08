## Purpose

Kuki's kit as built: four strikes, a charged attack, Grass Ring of Sanctification with its ring and drain, and Gyoei Narukami Kariyama Rite's seven hits or twelve at half health or less, with Ascension 1's Breaking Free, Ascension 4 and Constellations 1, 2, 4 and 6 built.

## Requirements

### Requirement: Kuki's strikes and charged attack

Kuki's four strikes SHALL land in order, and her charged attack SHALL land two slashes, each hitting the enemies within reach.

#### Scenario: Four strikes in sequence

- **WHEN** the player uses normal attack four times in a row
- **THEN** the four strikes land in order on the enemies within reach

#### Scenario: Charged attack slashes

- **WHEN** the player uses the charged attack
- **THEN** both slashes land on the enemies within reach

### Requirement: Grass Ring of Sanctification

Kuki's elemental skill SHALL create a ring that every 90 frames from its 23rd heals the active character from her Max HP and a flat amount, and strikes two frames after each tick, and the cast SHALL drain 30% of her health without going below 20%.

#### Scenario: Ring heals and strikes on each tick

- **GIVEN** Grass Ring of Sanctification has been cast
- **WHEN** a tick comes due, 90 frames after the last
- **THEN** the active character is healed
- **AND** the ring strikes two frames later

#### Scenario: A second cast replaces the ring

- **GIVEN** Grass Ring of Sanctification is on the field
- **WHEN** Kuki casts Sanctifying Ring again
- **THEN** the new ring replaces the old one, and one ring stands

#### Scenario: Drain stops at the floor

- **GIVEN** Kuki's health is at or near 20%
- **WHEN** the cast drains her health
- **THEN** her health does not drop below 20%

### Requirement: Gyoei Narukami Kariyama Rite

Kuki's elemental burst SHALL deal seven hits, or twelve at half her health or less, each dealing a share of her Max HP as flat damage.

#### Scenario: Seven hits land

- **WHEN** the player casts Gyoei Narukami Kariyama Rite
- **THEN** seven hits land on the enemies in reach
- **AND** each hit deals damage equal to a share of Kuki's Max HP

### Requirement: Kuki's burst hit count at half health

Kuki's burst SHALL land seven hits while her health is above half, and twelve at half or less, the hits past the seventh each following the last at the record's own gap.

#### Scenario: Seven hits above half health

- **GIVEN** Kuki's health is above half
- **WHEN** the player casts Gyoei Narukami Kariyama Rite
- **THEN** seven hits land

#### Scenario: Twelve hits at half health or less

- **GIVEN** Kuki's health is at half or less
- **WHEN** the player casts Gyoei Narukami Kariyama Rite
- **THEN** twelve hits land on the enemies in reach

### Requirement: Constellation 1 widens the burst

From Constellation 1, Gyoei Narukami Kariyama Rite's hits SHALL land on the wider area of 6 metres rather than 4.

#### Scenario: Constellation 1's burst hits the wider area

- **GIVEN** Kuki has Constellation 1
- **WHEN** the player casts Gyoei Narukami Kariyama Rite
- **THEN** its hits land on the area of 6 metres

### Requirement: Constellation 2 extends the Grass Ring

From Constellation 2, Grass Ring of Sanctification SHALL stand 3 seconds longer than its base.

#### Scenario: Constellation 2's ring stands 3 seconds longer

- **GIVEN** Kuki has Constellation 2
- **WHEN** she casts Grass Ring of Sanctification
- **THEN** the ring stands for 3 seconds longer than without Constellation 2

### Requirement: Kuki's Ascension and Constellations 4 and 6

Kuki's Ascension 1, Ascension 4, Constellation 4 and Constellation 6 SHALL take effect.

#### Scenario: Breaking Free raises the Healing Bonus at half health

- **GIVEN** Kuki has Ascension 1
- **WHEN** her health is at half or less
- **THEN** her Healing Bonus is raised by 15%

#### Scenario: Ascension 4's ring heal reads her Elemental Mastery at each tick

- **GIVEN** Kuki has Ascension 4 and Grass Ring of Sanctification is on the field
- **AND** an Elemental Mastery buff is put on her after the first tick
- **WHEN** the second tick lands
- **THEN** the second heal is larger than the first

#### Scenario: Thundergrass Mark under the ring

- **GIVEN** Kuki has Constellation 4 and her Grass Ring stands
- **WHEN** the character on the field lands a normal, charged or plunging hit on an enemy
- **THEN** that enemy takes Electro DMG of 9.7% of Kuki's Max HP in a circle of radius 2, once every 5 seconds

#### Scenario: A lethal fall is refused once a minute

- **GIVEN** Kuki has Constellation 6
- **WHEN** a hit would take her HP to none
- **THEN** her HP is held at 1 instead, and a second refusal waits for 60 seconds

#### Scenario: Falling past 25% HP gives Elemental Mastery

- **GIVEN** Kuki has Constellation 6
- **WHEN** her HP falls past 25%
- **THEN** she gains 150 Elemental Mastery for 15 seconds, once every 60 seconds
