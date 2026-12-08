## Purpose

Kamisato Ayato's kit as built: his strikes, charged attack and plunges, Kamisato Art: Kyouka with its water illusion and Soukai Kanka stance of Shunsuiken strikes and Namisen stacks, and Kamisato Art: Suiyuu's field, with his first ascension, his fourth-ascension energy off the field and his first, second, fourth and sixth constellations built; Suiyuu's normal attack DMG bonus is left unbuilt.

## Requirements

### Requirement: Five strikes, charged attack and plunges

Kamisato Ayato's five strikes, charged attack, collision and two plunges SHALL be his normal attacks and plunges.

#### Scenario: Strike chain plays five strikes in order

- **GIVEN** Ayato is the character on the field
- **WHEN** the player presses the attack button repeatedly
- **THEN** his five strikes play in order and each deals its own hit

### Requirement: Kamisato Art: Kyouka explodes an illusion and starts a stance

Kamisato Art: Kyouka SHALL explode a water illusion 35 frames after its cast and SHALL start the Soukai Kanka stance.

#### Scenario: The illusion explodes after 35 frames

- **GIVEN** Ayato is the character on the field
- **WHEN** the player casts Kamisato Art: Kyouka
- **THEN** the illusion's hit lands 35 frames after the cast
- **AND** the Soukai Kanka stance begins

### Requirement: Soukai Kanka strikes build Namisen stacks

While Soukai Kanka lasts, Ayato's normal attacks SHALL be Shunsuiken strikes that add a share of his Max HP per Namisen stack to their damage, and each enemy struck SHALL add a stack.

#### Scenario: A Shunsuiken strike adds damage per stack

- **GIVEN** Soukai Kanka stands and Namisen stacks are held
- **WHEN** a Shunsuiken strike lands on an enemy
- **THEN** its damage rises by a share of Ayato's Max HP for each stack
- **AND** the enemy struck adds one Namisen stack

#### Scenario: Namisen stacks stop at their cap

- **GIVEN** Namisen stacks are at their cap, four below Constellation 2 and five from it
- **WHEN** a Shunsuiken strike lands on an enemy
- **THEN** no further stack is added

### Requirement: Leaving the field ends the stacks and the stance

The Namisen stacks and the Soukai Kanka stance SHALL end when Ayato leaves the field.

#### Scenario: Switching Ayato off the field clears the stacks

- **GIVEN** Soukai Kanka stands and Namisen stacks are held
- **WHEN** the player switches Ayato off the field
- **THEN** the stacks are cleared
- **AND** the stance ends

### Requirement: Kamisato Art: Suiyuu's field follows Ayato

Kamisato Art: Suiyuu SHALL raise a field that follows Ayato's body for eighteen seconds and strikes on each of its ticks.

#### Scenario: The field strikes every enemy in reach on each tick

- **GIVEN** Ayato is the character on the field
- **WHEN** the player casts Kamisato Art: Suiyuu
- **THEN** the field follows Ayato's body for eighteen seconds
- **AND** on each tick it strikes every enemy within 12.5 metres of his body, not one random enemy

### Requirement: Constellation 2 raises Max HP while Ayato holds three Namisen stacks

At Constellation 2 Ayato SHALL raise his Max HP by 50% while he holds three or more Namisen stacks.

#### Scenario: Three stacks raise Max HP by half

- **GIVEN** Ayato is at Constellation 2 and holds three Namisen stacks
- **WHEN** his Max HP is read
- **THEN** it is 50% higher than without the bonus

#### Scenario: Two stacks give nothing

- **GIVEN** Ayato is at Constellation 2 and holds two Namisen stacks
- **WHEN** his Max HP is read
- **THEN** no Max HP bonus applies

### Requirement: Constellation 4 gives the party attack speed when Suiyuu is cast

At Constellation 4 casting Kamisato Art: Suiyuu SHALL give every party member 15% attack speed for 15 seconds.

#### Scenario: Casting Suiyuu gives every party member the bonus

- **GIVEN** Ayato is at Constellation 4
- **WHEN** the player casts Kamisato Art: Suiyuu
- **THEN** every party member gains 15% normal attack speed for 15 seconds

### Requirement: Constellation 1 raises normal attacks on enemies at half health

At Constellation 1 Ayato's normal attacks, Shunsuiken strikes included, SHALL raise their DMG Bonus by 40% against an enemy at half its HP or less.

#### Scenario: A normal attack on an enemy at half health gets the bonus

- **GIVEN** Ayato is at Constellation 1
- **WHEN** his normal attack hits an enemy at half its HP or less
- **THEN** that hit's DMG Bonus is raised by 40%

#### Scenario: A normal attack on an enemy above half health gets no bonus

- **GIVEN** Ayato is at Constellation 1
- **WHEN** his normal attack hits an enemy above half its HP
- **THEN** no DMG Bonus from Constellation 1 applies

### Requirement: Constellation 6 adds a pair of Shunsuiken strikes after Kyouka

At Constellation 6 each cast of Kamisato Art: Kyouka SHALL arm one extra pair of Shunsuiken strikes, each dealing 450% of Ayato's ATK, which the first enemy struck by a Shunsuiken strike while armed sets off.

#### Scenario: The first Shunsuiken strike after Kyouka sets off the pair

- **GIVEN** Ayato is at Constellation 6 and has cast Kamisato Art: Kyouka
- **WHEN** a Shunsuiken strike hits an enemy
- **THEN** the extra pair of strikes lands, each dealing 450% of his ATK

#### Scenario: Later strikes set off no further pair

- **GIVEN** Ayato is at Constellation 6 and the extra pair has already landed since the last Kyouka cast
- **WHEN** another Shunsuiken strike hits an enemy
- **THEN** no further pair lands

#### Scenario: Below Constellation 6 no pair lands

- **GIVEN** Ayato is at Constellation 5 and has cast Kamisato Art: Kyouka
- **WHEN** a Shunsuiken strike hits an enemy
- **THEN** no extra pair lands
