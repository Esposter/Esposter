## Purpose

Illuga's kit as built: his four strikes, charged attack, plunges, Press of his skill and burst's two hits, Haunted Night and Nightingale's Song, Torchforger's Covenant's Lightkeeper's Oath, and Constellations 1, 2, 4 and 6, with his skill's Hold not built, the Geo Constructs' stacks not built, and his timings provisional.

## Requirements

### Requirement: Four strikes

Illuga's four strikes SHALL play in order from the attack button as his normal attacks.

#### Scenario: Strike chain plays four strikes in order

- **GIVEN** Illuga is the character on the field
- **WHEN** the player presses the attack button repeatedly
- **THEN** his four strikes play in order

### Requirement: Charged attack deals its own hits

Illuga's charged attack SHALL deal its own hits.

#### Scenario: Charged attack deals its hits

- **GIVEN** Illuga is the character on the field
- **WHEN** the player holds the attack button to charge
- **THEN** the charged attack deals its own hits

### Requirement: Plunges deal their own hits

Illuga's plunges SHALL each deal their own hits.

#### Scenario: Plunge deals its own hit

- **GIVEN** Illuga is in the air
- **WHEN** the player plunges
- **THEN** the plunge deals its own hit

### Requirement: Skill's Press deals two hits

Pressing Illuga's skill SHALL deal the two hits of its Press.

#### Scenario: Pressing the skill lands the Press

- **GIVEN** Illuga is the character on the field
- **WHEN** the player presses the skill
- **THEN** the two hits of the Press land

#### Scenario: Holding the skill deals only the Press

- **GIVEN** Illuga is the character on the field
- **WHEN** the player holds the skill
- **THEN** the two Press hits land alone
- **AND** no hit of the Hold is dealt

### Requirement: Burst deals two hits

Illuga's burst SHALL deal its two hits.

#### Scenario: Casting the burst lands both hits

- **GIVEN** Illuga is the character on the field
- **WHEN** the player casts the burst
- **THEN** both of its hits land

### Requirement: The burst starts Haunted Night and Nightingale's Song

Illuga's burst SHALL start Haunted Night's Oriole-Song for twenty seconds with twenty-one stacks of Nightingale's Song.

#### Scenario: The burst starts Haunted Night

- **GIVEN** Illuga is the character on the field
- **WHEN** the player casts the burst
- **THEN** Haunted Night's Oriole-Song holds for twenty seconds with twenty-one stacks

### Requirement: A nearby active member's Geo hit spends a stack and gains the bonus

Each Geo hit a nearby active party member lands on an enemy SHALL spend one stack, and that hit SHALL gain Geo DMG of 33.6% of Illuga's Elemental Mastery for the stack it spends.

#### Scenario: A Geo hit by the active member spends a stack and gains the bonus

- **GIVEN** Haunted Night holds and a party member other than Illuga is on the field
- **WHEN** that member's Geo hit lands on an enemy
- **THEN** one stack is spent
- **AND** the hit's base damage gains 33.6% of Illuga's Elemental Mastery

### Requirement: Illuga's own hits spend no stack and gain no bonus

Illuga's own hits SHALL spend no stack and gain no bonus.

#### Scenario: Illuga's own hit gains nothing

- **GIVEN** Haunted Night holds and Illuga is on the field
- **WHEN** his own Geo hit lands on an enemy
- **THEN** no stack is spent and no bonus applies

### Requirement: Torchforger's Covenant's Lightkeeper's Oath

From ascension 1, Illuga's skill or burst SHALL give each other deployed party member Lightkeeper's Oath for twenty seconds. A member's Geo hits under it SHALL gain 5% CRIT Rate and 10% CRIT DMG, and while the team is Ascendant Gleam, the member SHALL gain 50 Elemental Mastery.

#### Scenario: The burst gives the others the Oath from ascension 1

- **GIVEN** Illuga has ascension 1 and a party member is deployed beside him
- **WHEN** the player casts the burst
- **THEN** the other member carries Lightkeeper's Oath for twenty seconds
- **AND** Illuga carries none

#### Scenario: Below ascension 1 the Oath is not given

- **GIVEN** Illuga has ascension 0
- **WHEN** the player casts the burst
- **THEN** no member carries Lightkeeper's Oath

### Requirement: Constellation 1 gives Energy on a Geo-related reaction

At Constellation 1, a Geo-related reaction Illuga triggers while he is on the field SHALL give him 12 Energy, at most once every 15 seconds.

#### Scenario: A Geo-related reaction on the field gives Energy

- **GIVEN** Illuga has Constellation 1 and is on the field
- **WHEN** he triggers a Crystallize reaction
- **THEN** he regains 12 Energy

#### Scenario: A second reaction within 15 seconds gives nothing

- **GIVEN** Illuga has Constellation 1 and a Geo-related reaction gave him Energy less than 15 seconds ago
- **WHEN** he triggers another Geo-related reaction
- **THEN** he regains no Energy

#### Scenario: Below Constellation 1 nothing is given

- **GIVEN** Illuga has Constellation 0 and is on the field
- **WHEN** he triggers a Crystallize reaction
- **THEN** he regains no Energy

### Requirement: Constellation 2 summons Aedon's hit

At Constellation 2, for every seven stacks of Nightingale's Song consumed, Illuga SHALL summon one Geo hit of 400% of his Elemental Mastery and 200% of his DEF as Elemental Burst DMG on one nearby opponent.

#### Scenario: Seven stacks consumed summon one hit

- **GIVEN** Illuga has Constellation 2 and Haunted Night holds
- **WHEN** seven stacks are consumed
- **THEN** one Aedon hit is summoned

#### Scenario: Below Constellation 2 nothing is summoned

- **GIVEN** Illuga has Constellation 1
- **WHEN** seven stacks are consumed
- **THEN** no Aedon hit is summoned

### Requirement: Constellation 4 gives the active member DEF

At Constellation 4, while Haunted Night holds, the active party member SHALL gain 200 DEF.

#### Scenario: The active member gains 200 DEF

- **GIVEN** Illuga has Constellation 4 and Haunted Night holds
- **WHEN** a party member other than Illuga is on the field
- **THEN** that member gains 200 DEF

### Requirement: Constellation 6 enhances Lightkeeper's Oath

At Constellation 6, Lightkeeper's Oath SHALL give 10% CRIT Rate and 30% CRIT DMG to Geo hits, and under Ascendant Gleam, 80 Elemental Mastery.

#### Scenario: The enhanced Oath raises the CRIT and the Elemental Mastery

- **GIVEN** Illuga has Constellation 6 and a party member carries Lightkeeper's Oath
- **WHEN** that member's Geo hit is priced
- **THEN** the hit gains 10% CRIT Rate and 30% CRIT DMG

### Requirement: Provisional timings and areas

Illuga's hit timings and areas SHALL stay provisional until a recording of his attacks settles them.

#### Scenario: A recording settles the timings

- **GIVEN** a recording of Illuga's attacks exists
- **WHEN** its timings and areas are compared with the kit's
- **THEN** the timings and areas stay provisional until the comparison settles them

### Requirement: Unbuilt effects

The stacks a Geo Construct gives Nightingale's Song SHALL NOT take effect.

#### Scenario: A Geo Construct adds no stacks

- **GIVEN** Haunted Night holds
- **WHEN** a Geo Construct is on the field
- **THEN** it adds no Nightingale's Song stacks
