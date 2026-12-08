## Purpose

Dahlia's kit as built: her four strikes, charged attack, Immersive Ordinance's tap and hold, Radiant Psalter's shield and its regeneration from Benison stacks, the Benison stacks her normal attacks gain, and Constellations 1, 2, 4 and 6. Her Ascension passives, Ascension 4's attack speed and Immersive Ordinance's particles are not built.

## Requirements

### Requirement: Strikes and charged attack

Dahlia's normal attacks SHALL be four strikes and a charged attack, and they SHALL deal the poise the design gives them.

#### Scenario: Strike chain plays four strikes in order

- **GIVEN** Dahlia is the character on the field
- **WHEN** the player presses the attack button repeatedly
- **THEN** her four strikes play in order
- **AND** each hit deals the poise the design gives it

#### Scenario: Charged attack costs 20 stamina

- **GIVEN** Dahlia has 20 stamina
- **WHEN** the player holds the attack button to charge
- **THEN** the charged attack spends 20 stamina

### Requirement: Plunge poise

Dahlia's low, high and collision plunges SHALL deal 100, 150 and 25 poise, a provisional value.

#### Scenario: A low plunge deals 100 poise

- **GIVEN** Dahlia is in the air
- **WHEN** her low plunge hits an enemy
- **THEN** the enemy takes 100 poise damage

#### Scenario: A collision plunge deals 25 poise

- **GIVEN** Dahlia is in the air
- **WHEN** her collision plunge hits an enemy
- **THEN** the enemy takes 25 poise damage

### Requirement: Immersive Ordinance tap and hold

Immersive Ordinance SHALL act as a tap or a hold, and SHALL cool for 9 seconds after either before it can be used again.

#### Scenario: A tap casts Immersive Ordinance

- **GIVEN** Dahlia is the character on the field
- **WHEN** the player taps Immersive Ordinance
- **THEN** Immersive Ordinance casts and its cooldown starts

#### Scenario: A hold past the threshold casts the hold

- **GIVEN** Dahlia is the character on the field
- **WHEN** the player holds Immersive Ordinance past half a second, a provisional threshold
- **THEN** the hold version casts

#### Scenario: A press during the cooldown does nothing

- **GIVEN** Immersive Ordinance was used less than 9 seconds ago
- **WHEN** the player presses it again
- **THEN** it does not cast

### Requirement: Radiant Psalter shield

Radiant Psalter SHALL cost 60 energy, cool for 15 seconds, and place a shield on Dahlia 31 frames after the cast.

#### Scenario: The shield is placed 31 frames after the cast

- **GIVEN** Dahlia has 60 energy
- **WHEN** the player casts Radiant Psalter
- **THEN** a shield is placed on Dahlia 31 frames later, sized as a share of her max HP plus a flat amount
- **AND** the shield lasts the 12 seconds Favonian Favor holds, counted from its placement

#### Scenario: Radiant Psalter is refused during its cooldown

- **GIVEN** Radiant Psalter was cast less than 15 seconds ago
- **WHEN** the player casts it again
- **THEN** it does not cast

### Requirement: Radiant Psalter's shield is made again from a Benison stack

A broken shield SHALL be made again 26 frames after it breaks, and a Benison stack gained with no shield up SHALL make one 31 frames on. Each SHALL spend one stack, and each SHALL happen only while Favonian Favor has that long left.

#### Scenario: A broken shield is made again from a stack

- **GIVEN** Dahlia has a Benison stack and Favonian Favor has at least 26 frames left
- **WHEN** her shield breaks
- **THEN** a new shield is placed 26 frames later and one stack is spent

#### Scenario: A broken shield is not made again without a stack

- **GIVEN** Dahlia has no Benison stack
- **WHEN** her shield breaks
- **THEN** no new shield is placed

#### Scenario: A stack gained with no shield up makes one 31 frames on

- **GIVEN** Dahlia has no shield up and Favonian Favor has at least 31 frames left
- **WHEN** a Benison stack is gained
- **THEN** a shield is placed 31 frames later and one stack is spent

### Requirement: Normal attacks gain Benison stacks, and Constellation 1 returns energy for each

Four hits by the active member with normal attacks during Favonian Favor SHALL gain Dahlia one Benison stack, up to four a Favonian Favor. From constellation 1, each stack gained SHALL return 2.5 energy.

#### Scenario: Four hits gain a stack

- **GIVEN** Dahlia is at constellation 1 and her Favonian Favor holds
- **WHEN** her active member hits opponents 4 times with normal attacks
- **THEN** Dahlia gains 2.5 energy

#### Scenario: Stacks are capped at four a Favonian Favor

- **GIVEN** four stacks have been gained during one Favonian Favor
- **WHEN** her active member hits opponents with normal attacks again
- **THEN** no further stack is gained

#### Scenario: A hit within three frames of a counted hit counts once

- **GIVEN** a hit has counted
- **WHEN** another hit lands within three frames of it
- **THEN** the second hit does not count

#### Scenario: Hits that do not count

- **WHEN** a member other than the active one hits, a hit is not a normal attack, or a hit lands outside Favonian Favor
- **THEN** no stack is gained

#### Scenario: Below constellation 1 a stack gives no energy

- **GIVEN** Dahlia is at constellation 0
- **WHEN** a stack is gained
- **THEN** she gains no energy

### Requirement: Fourth constellation lengthens Favonian Favor

From constellation 4, Radiant Psalter's shield SHALL hold for three seconds longer than the Favonian Favor's table seconds.

#### Scenario: The shield holds three seconds longer from the fourth constellation

- **GIVEN** Dahlia is at constellation 4
- **WHEN** the burst places Radiant Psalter's shield
- **THEN** the shield holds 15 seconds

#### Scenario: Below the fourth constellation the shield holds the table's seconds

- **GIVEN** Dahlia is at constellation 3
- **WHEN** the burst places Radiant Psalter's shield
- **THEN** the shield holds 12 seconds

### Requirement: Second constellation raises Shield Strength on a shield made from a stack

From constellation 2, the member on the field SHALL have 25% more Shield Strength for 12 seconds from each shield made from a Benison stack, refreshed by the next such shield.

#### Scenario: A shield made from a stack raises the member's Shield Strength

- **GIVEN** Dahlia is at constellation 2 and a Benison stack makes a shield again
- **WHEN** the shield is placed
- **THEN** the member on the field has 25% more Shield Strength for 12 seconds

#### Scenario: Below constellation 2 no Shield Strength is added

- **GIVEN** Dahlia is at constellation 1
- **WHEN** a Benison stack makes a shield again
- **THEN** the member on the field gains no Shield Strength

### Requirement: Sixth constellation raises the active member's attack speed and revives it

From constellation 6, the active member under Favonian Favor SHALL have its Normal Attack SPD raised 10%, and a fall of that member while the favour holds SHALL revive it to all its HP, once every 15 minutes.

#### Scenario: The active member's attack speed rises while the favour holds

- **GIVEN** Dahlia is at constellation 6 and Favonian Favor holds
- **WHEN** the active member is any character
- **THEN** that member's Normal Attack SPD is 10% higher

#### Scenario: A fall under the favour is revived once every 15 minutes

- **GIVEN** Dahlia is at constellation 6 and Favonian Favor holds
- **WHEN** the active member falls
- **THEN** it is revived to all its HP, and a second fall within 15 minutes is not revived
