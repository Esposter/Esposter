## Purpose

Thoma's kit as built: Blazing Blessing's hit, shield and Pyro infusion, and Crimson Ooyoroi's initial hit with its Fiery Collapses and their shield, with Flaming Assault from Ascension 4, with Constellations 1, 2, 4 and 6 built, and his Ascension 1 passive left unbuilt.

## Requirements

### Requirement: Thoma's strikes, charged attack and plunges

Thoma's four strikes and charged attack SHALL land on the enemies within reach, and his collision and two plunges SHALL land 0.4 seconds after they start.

#### Scenario: Four strikes in sequence

- **WHEN** the player uses normal attack four times in a row
- **THEN** the four strikes land in order on the enemies within reach

#### Scenario: Plunge lands 0.4 seconds in

- **WHEN** the player starts a plunge attack
- **THEN** the plunge lands 0.4 seconds after it starts

### Requirement: Blazing Blessing

Blazing Blessing SHALL deal its hit, set a shield from a share of Thoma's Max HP plus a flat amount, and infuse Thoma with Pyro for 30 frames, and a recast SHALL replace the shield he holds (open on the design page).

#### Scenario: Skill sets the shield and infusion

- **WHEN** the player presses Blazing Blessing
- **THEN** its hit lands
- **AND** a shield of a share of Thoma's Max HP plus a flat amount is set
- **AND** Thoma is infused with Pyro for 30 frames

#### Scenario: Recast replaces the shield

- **GIVEN** Blazing Blessing's shield is standing
- **WHEN** the player presses Blazing Blessing again
- **THEN** the new shield replaces the old one (open on the design page)

### Requirement: Crimson Ooyoroi and Fiery Collapse

Crimson Ooyoroi SHALL stand as a summon for 15 seconds, and each normal attack the active character starts SHALL set off a Fiery Collapse at most once a second, a box 4.5 metres wide and 8 metres long dealing 1 unit of Pyro at 11 frames.

#### Scenario: Normal attack sets off a Fiery Collapse

- **GIVEN** Crimson Ooyoroi is standing
- **WHEN** the active character starts a normal attack
- **THEN** a Fiery Collapse lands 11 frames later in the 4.5-by-8-metre box

#### Scenario: Collapses come at most once a second

- **GIVEN** a Fiery Collapse has just been set off
- **WHEN** another normal attack starts within one second
- **THEN** no second Fiery Collapse is set off

### Requirement: Fiery Collapse shield

The first enemy a Fiery Collapse strikes SHALL give the team a shield of a share of Thoma's Max HP plus a flat amount, stacked onto the shield already standing up to the most Blazing Blessing's shield may hold, for 8 seconds.

#### Scenario: Shield stacks up to the cap

- **GIVEN** a shield from Blazing Blessing is standing
- **WHEN** a Fiery Collapse strikes its first enemy
- **THEN** the team's shield grows by the collapse's amount
- **AND** the shield stops at the most Blazing Blessing's shield may hold

### Requirement: A Fiery Collapse adds a share of Thoma's Max HP to its DMG from Ascension 4

From Ascension 4, each Fiery Collapse SHALL add 2.2% of Thoma's Max HP to its base DMG.

#### Scenario: Flaming Assault raises a Fiery Collapse

- **GIVEN** Thoma has reached Ascension 4 and Crimson Ooyoroi stands
- **WHEN** a Fiery Collapse strikes
- **THEN** its base DMG gains 2.2% of Thoma's Max HP

### Requirement: Constellation 6's party DMG Bonus

From Constellation 6, each Blazing Blessing SHALL give the team 15% DMG on normal, charged and plunging attacks for six seconds, restarting on each recast. Thoma's own attacks and each other member's attacks SHALL both gain it.

#### Scenario: A party member's normal attack gains the bonus

- **GIVEN** Thoma has Constellation 6 and Blazing Blessing has just been cast
- **WHEN** a party member lands a normal, charged or plunging attack within six seconds
- **THEN** its DMG gains 15%

#### Scenario: Other attacks and lapsed bonuses get nothing

- **GIVEN** Thoma has Constellation 5, or six seconds have passed since the last Blazing Blessing
- **WHEN** a party member lands a normal attack or an elemental skill
- **THEN** no DMG bonus applies

### Requirement: Unbuilt Thoma effects

Thoma's Ascension 1 passive and Fiery Collapse on a shielded character's damage SHALL NOT take effect.

#### Scenario: Unbuilt effects do nothing

- **GIVEN** Thoma has his Ascension 1 passive unlocked
- **WHEN** the player fights with Thoma
- **THEN** that effect has no effect

### Requirement: Constellation 1 cuts Thoma's cooldowns when a protected ally is attacked

Constellation 1 SHALL cut Blazing Blessing's and Crimson Ooyoroi's cooldowns by 3 seconds when a character Blazing Barrier protects, other than Thoma, is attacked, once every 20 seconds.

#### Scenario: A protected ally is attacked

- **GIVEN** Thoma has Constellation 1 and his Blazing Barrier protects an ally
- **WHEN** the ally is attacked and the shield takes part of the strike
- **THEN** both cooldowns drop by 3 seconds, and no further cut comes for 20 seconds

### Requirement: Constellation 2 holds Crimson Ooyoroi for three seconds longer

At Constellation 2 Crimson Ooyoroi SHALL stand for 18 seconds, three seconds past its 15.

#### Scenario: Crimson Ooyoroi stands 18 seconds at Constellation 2

- **GIVEN** Thoma has Constellation 2
- **WHEN** the player casts the burst, Crimson Ooyoroi
- **THEN** Crimson Ooyoroi stands for 18 seconds

#### Scenario: Below Constellation 2 Crimson Ooyoroi stands 15 seconds

- **GIVEN** Thoma has Constellation 1
- **WHEN** the player casts the burst, Crimson Ooyoroi
- **THEN** Crimson Ooyoroi stands for 15 seconds

### Requirement: Constellation 4 restores 15 Energy to Thoma after Crimson Ooyoroi

At Constellation 4 casting Crimson Ooyoroi SHALL restore 15 Energy to Thoma 8 frames into the burst.

#### Scenario: Thoma gains 15 Energy 8 frames into the burst

- **GIVEN** Thoma has Constellation 4
- **WHEN** the player casts the burst, Crimson Ooyoroi
- **THEN** Thoma gains 15 Energy 8 frames later

#### Scenario: Below Constellation 4 the burst restores no Energy

- **GIVEN** Thoma has Constellation 3
- **WHEN** the player casts the burst, Crimson Ooyoroi
- **THEN** no Energy is restored by it
