## Purpose

Jahoda's kit as built: her three strikes, a fully charged shot, a collision and two plunges, Savvy Strategy's pursuit with its flask and drains, and Hidden Aces' first hit, heals and robots, Constellation 6's Moonsign buff, and her Moonsign Benediction, Rooftop Dash, as her record holds it, with Ascension 1 and 4 and Constellations 1, 2, 4 and 6 built, and her Meowball built.

## Requirements

### Requirement: Three strikes and fully charged shot deal their poise

Jahoda's three strikes and fully charged shot SHALL be her normal attacks, and their hits SHALL deal the poise.

#### Scenario: Strike chain plays three strikes in order

- **GIVEN** Jahoda is the character on the field
- **WHEN** the player presses the attack button repeatedly
- **THEN** her three strikes play in order

#### Scenario: A fully charged shot hits its target

- **GIVEN** Jahoda has charged her shot fully
- **WHEN** the player releases the shot
- **THEN** the shot hits its target

#### Scenario: Strikes and shot deal their poise

- **GIVEN** Jahoda is the character on the field
- **WHEN** a strike or the fully charged shot lands
- **THEN** it deals the poise

### Requirement: Savvy Strategy drains its flask on a second press

Savvy Strategy SHALL drain its flask on a second press, and the drain SHALL land 2 frames after that press when the flask is full and 4 frames after it when the flask is not full.

#### Scenario: A full flask drains 2 frames after the press

- **GIVEN** Savvy Strategy's flask is full
- **WHEN** the player presses Savvy Strategy again
- **THEN** the drain lands 2 frames after the press, cast where Jahoda stands

#### Scenario: An unfilled flask drains 4 frames after the press

- **GIVEN** Savvy Strategy's flask is not full
- **WHEN** the player presses Savvy Strategy again
- **THEN** the drain lands 4 frames after the press, cast where Jahoda stands

#### Scenario: The cooldown starts at the press

- **GIVEN** Savvy Strategy is off cooldown
- **WHEN** the player presses Savvy Strategy
- **THEN** its 15-second cooldown starts at that press

### Requirement: Hidden Aces deals its first hit

Hidden Aces SHALL deal its first hit when Jahoda casts it.

#### Scenario: Casting Hidden Aces lands its first hit

- **GIVEN** Jahoda is the character on the field and Hidden Aces is off cooldown
- **WHEN** the player casts Hidden Aces
- **THEN** its first hit lands

#### Scenario: Hidden Aces cannot be cast during its cooldown

- **GIVEN** Hidden Aces is cooling down
- **WHEN** the player casts Hidden Aces again
- **THEN** nothing happens

### Requirement: Hidden Aces heals on its own clock

Hidden Aces SHALL heal the active character every 87 frames from its 12th frame for the burst's 790 frames, and while the active character has over 70% of her health SHALL heal the member with the lowest share of health as well. Each heal's share of Jahoda's ATK SHALL read her ATK with the buffs on her as they stand at that tick.

#### Scenario: The active character is healed on each of nine ticks

- **GIVEN** Jahoda is the character on the field and her health is at 10%
- **WHEN** the player casts Hidden Aces
- **THEN** she is healed on frames 12, 99, 186, 273, 360, 447, 534, 621 and 708, and on no frame after

#### Scenario: Above 70% of her health, the lowest member is healed on the first tick

- **GIVEN** Jahoda is at 90% of her health and a partner at 40%
- **WHEN** the player casts Hidden Aces
- **THEN** the partner is healed on frame 12

#### Scenario: At 70% of her health or below, only the active character is healed

- **GIVEN** Jahoda is at 50% of her health and a partner at 40%
- **WHEN** the player casts Hidden Aces
- **THEN** the partner's health does not change

#### Scenario: An ATK buff put on her after the first tick raises the next heal

- **GIVEN** Jahoda is the character on the field at 10% of her health, and her Hidden Aces is cast
- **AND** an ATK buff is put on her after the first tick
- **WHEN** the second tick lands
- **THEN** the second heal is larger than the first

### Requirement: Hidden Aces' robots absorb an aura and strike the three nearest enemies

Hidden Aces SHALL have two robots at Ascendant Gleam, each of which SHALL absorb the aura its circle holds at its first check and strike the three nearest enemies with that element.

#### Scenario: A robot absorbs an aura at its first check and strikes 41 frames later

- **GIVEN** Jahoda is at Ascendant Gleam and an enemy holding a Pyro aura stands within her robots' circle
- **WHEN** the player casts Hidden Aces
- **THEN** the first robot's Pyro strikes land on the nearest enemies on frames 47, 187, 327, 467, 607 and 747, and on no frame after

#### Scenario: A robot that finds no aura checks again 46 frames later

- **GIVEN** an enemy takes a Hydro aura after the first check, at frame 6
- **WHEN** the player casts Hidden Aces
- **THEN** the robot absorbs it at frame 52 and its first strike lands on frame 93

#### Scenario: A strike lands on the three nearest enemies

- **GIVEN** four enemies stand at 1, 2, 3 and 4 metres from Jahoda, the nearest holding a Pyro aura
- **WHEN** the robot's first strike lands
- **THEN** it lands on the enemies at 1, 2 and 3 metres, nearest first

#### Scenario: The second robot checks 41 frames after the first

- **GIVEN** an enemy holding a Pyro aura stands within the circles from the start
- **WHEN** the player casts Hidden Aces
- **THEN** the second robot absorbs at frame 47 and strikes on frames 88, 228, 368, 508, 648 and 788

#### Scenario: The robots are not cast at Nascent Gleam

- **GIVEN** the team is at Nascent Gleam
- **WHEN** the player casts Hidden Aces
- **THEN** no robot checks an aura

### Requirement: Plunges land at once with the shared reach

Jahoda's collision and two plunges SHALL land at once with the shared reach, and their timing SHALL stay borrowed until a recording settles it.

#### Scenario: A plunge lands at once

- **GIVEN** Jahoda is in the air
- **WHEN** the player plunges
- **THEN** the plunge lands at once with the shared reach
- **AND** its timing stays borrowed until a recording settles it

### Requirement: Constellation 6 buffs the Moonsign team when a full flask drains at Ascendant Gleam

At Constellation 6, when Savvy Strategy's flask drains full with the deployed team at Ascendant Gleam, each deployed member with a Moonsign Benediction SHALL gain 5% Crit Rate and 40% Crit DMG for 20 seconds.

#### Scenario: A full flask drains at Ascendant Gleam and buffs each Moonsign member

- **GIVEN** Jahoda has Constellation 6 and the deployed team is at Ascendant Gleam
- **WHEN** Savvy Strategy's flask drains full
- **THEN** each deployed member with a Moonsign Benediction gains 5% Crit Rate and 40% Crit DMG for 20 seconds

#### Scenario: A team at Nascent Gleam gets no Constellation 6 buff

- **GIVEN** Jahoda has Constellation 6 and the deployed team is at Nascent Gleam
- **WHEN** Savvy Strategy's flask drains full
- **THEN** no member gains a buff

#### Scenario: Constellation 5 gives no Moonsign buff

- **GIVEN** Jahoda has Constellation 5 and the deployed team is at Ascendant Gleam
- **WHEN** Savvy Strategy's flask drains full
- **THEN** no member gains a buff

### Requirement: A full flask's drain at Ascendant Gleam starts ten Meowballs

At Ascendant Gleam, a full flask's drain SHALL start ten Meowballs, the first 129 frames after the drain and each 116 frames after the one before, each striking the living enemy nearest her body with the absorbed element.

#### Scenario: A full flask drains at Ascendant Gleam

- **GIVEN** the deployed team is at Ascendant Gleam
- **WHEN** Savvy Strategy's flask drains full with an element absorbed
- **THEN** a Meowball strikes the nearest enemy 129 frames later, and each of the other nine 116 frames after the one before

#### Scenario: A full flask drains below Ascendant Gleam

- **GIVEN** the deployed team is at Nascent Gleam
- **WHEN** Savvy Strategy's flask drains full
- **THEN** no Meowball strikes

#### Scenario: A Meowball gives Jahoda energy once per 3.5 seconds

- **GIVEN** Meowballs strike enemies
- **WHEN** a Meowball strikes within 3.5 seconds of the last one that gave energy
- **THEN** Jahoda gains no energy from it

#### Scenario: A press of Savvy Strategy ends the Meowballs still running

- **GIVEN** Meowballs are running
- **WHEN** the player presses Savvy Strategy
- **THEN** no further Meowball strikes

### Requirement: Constellation 1's Meowball bounce

At Constellation 1, a Meowball that strikes an enemy SHALL bounce half the time, 32 frames later, onto a random enemy within 8 metres of the one it struck, or onto that enemy when none is within 8 metres.

#### Scenario: A Meowball bounces onto a nearby enemy

- **GIVEN** Jahoda has Constellation 1 and a Meowball strikes an enemy
- **WHEN** the bounce roll succeeds and another enemy stands within 8 metres of it
- **THEN** a strike lands 32 frames later on that other enemy

#### Scenario: A Meowball whose bounce roll fails lands once

- **GIVEN** Jahoda has Constellation 1 and a Meowball strikes an enemy
- **WHEN** the bounce roll fails
- **THEN** no second strike lands

#### Scenario: Below Constellation 1 a Meowball does not bounce

- **GIVEN** Jahoda has no Constellation 1
- **WHEN** a Meowball strikes an enemy
- **THEN** no second strike lands

### Requirement: Constellation 2 adds the second element at Ascendant Gleam

At Ascendant Gleam from Constellation 2, the team's second most common element of Pyro, Hydro, Electro and Cryo SHALL add the effect Ascension 1 gives its most common element to Hidden Aces' robots and heals, the two effects adding up.

#### Scenario: The second element adds to the most common one's effect

- **GIVEN** Jahoda has Constellation 2 and Ascension 1 at Ascendant Gleam, with Pyro the team's most common element and Hydro its second
- **WHEN** she casts Hidden Aces
- **THEN** the robots' strikes deal 30% more damage and the heals 20% more

#### Scenario: Below Constellation 2 only the most common element counts

- **GIVEN** Jahoda has Constellation 1 and Ascension 1 at Ascendant Gleam, with Pyro the team's most common element and Hydro its second
- **WHEN** she casts Hidden Aces
- **THEN** the robots' strikes deal 30% more damage and the heals are not raised

### Requirement: Constellation 4 gives energy on each robot absorb

From Constellation 4, each time a Hidden Aces robot absorbs an aura, Jahoda SHALL gain 4 energy.

#### Scenario: A robot's absorb gives Jahoda energy

- **GIVEN** Jahoda has Constellation 4 and a robot is checking its circle
- **WHEN** the robot absorbs an aura
- **THEN** Jahoda gains 4 energy

#### Scenario: Constellation 3 gives no absorb energy

- **GIVEN** Jahoda has Constellation 3
- **WHEN** a robot absorbs an aura
- **THEN** Jahoda gains no energy from it
