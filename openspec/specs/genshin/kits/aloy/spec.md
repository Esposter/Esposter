## Purpose

Aloy's kit as built: her strikes, fully charged shot and plunges, with Freeze Bomb, its Chillwater Bomblets and their coil stacks giving Rushing Ice, her Ascension 1 and Ascension 4 passives built, and her constellations and normal attack bonuses left unbuilt.

## Requirements

### Requirement: Aloy's strikes, fully charged shot and plunges deal physical damage

Aloy's strikes, fully charged shot and plunges SHALL deal their hits on the timings of their animations, and their poise SHALL be as design.md gives it.

#### Scenario: A fully charged shot deals its hit

- **GIVEN** Aloy fully charges her shot
- **WHEN** the shot is released
- **THEN** it deals its hit on its animation's timing

### Requirement: Freeze Bomb throws a bomb and six bomblets

Freeze Bomb SHALL deal seven hits, the bomb and its six Chillwater Bomblets, and each hit SHALL give one unit of Cryo.

#### Scenario: Each bomblet strikes once

- **GIVEN** Aloy throws Freeze Bomb
- **WHEN** the bomb and its bomblets land
- **THEN** each of the seven hits strikes its target

#### Scenario: A bomblet adds one coil stack however many enemies it strikes

- **GIVEN** a Chillwater Bomblet strikes one or more enemies
- **WHEN** the hit lands
- **THEN** one coil stack is added for that bomblet

### Requirement: Four coil stacks give Aloy's attacks Cryo infusion for ten seconds

When Aloy holds four coil stacks her attacks SHALL be infused with Cryo for ten seconds, as Rushing Ice.

#### Scenario: Four coil stacks infuse her attacks with Cryo

- **GIVEN** Aloy holds four coil stacks
- **WHEN** she performs an attack
- **THEN** the attack deals Cryo damage
- **AND** the infusion lasts ten seconds

#### Scenario: Fewer than four coil stacks give no infusion

- **GIVEN** Aloy holds fewer than four coil stacks
- **WHEN** she performs an attack
- **THEN** the attack deals no Cryo infusion

### Requirement: Prophecies of Dawn strikes the circle round its offset point

Prophecies of Dawn SHALL strike the enemies inside its circle, which sits at its offset from Aloy and has its radius.

#### Scenario: Prophecies of Dawn strikes enemies in its circle

- **GIVEN** Aloy casts Prophecies of Dawn
- **WHEN** the burst strikes
- **THEN** it strikes the enemies inside its circle

### Requirement: Unbuilt effects

Aloy's six constellations, the clearing of her coil stacks after she leaves the field and her Coil and Rushing Ice normal attack bonuses SHALL NOT take effect.

#### Scenario: Unbuilt effects do nothing

- **GIVEN** Aloy has any of her six constellations unlocked
- **WHEN** the player fights with Aloy
- **THEN** no constellation effect applies
- **AND** her coil stacks are not cleared when she leaves the field
- **AND** her normal attacks gain no Coil or Rushing Ice bonus
