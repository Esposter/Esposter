## Purpose

Zibai's kit as built: her four strikes, charged attack, plunges and burst's two hits, Lunar Phase Shift with its own strikes, the fourth strike's extra instance at Ascendant Gleam and her Constellation 2 Lunar-Crystallize DMG in the shift, with her timings provisional and her Constellations 1, 4 and 6 left unbuilt.

## Requirements

### Requirement: Borrowed strike and burst timing

Zibai's four strikes, charged attack and burst's two hits SHALL land with the timing and reach of Keqing's, and her plunges with Bennett's, provisionally.

#### Scenario: Strikes land on Keqing's timing

- **WHEN** the player strikes with Zibai's normal attack
- **THEN** its four strikes land with Keqing's timing and reach

#### Scenario: Burst lands two hits

- **WHEN** the player casts Zibai's burst
- **THEN** two hits land, one for each of its two damage entries

### Requirement: Lunar Phase Shift plays its own strikes

Zibai's skill SHALL enter Lunar Phase Shift for its record's seconds, where her normal attacks and charged attack are Geo, as a stance with its own four normal attacks.

#### Scenario: Skill enters the shift

- **WHEN** the player uses Zibai's skill
- **THEN** Lunar Phase Shift holds for its seconds, where her strikes are Geo

### Requirement: Fourth normal attack's extra instance waits on Ascendant Gleam

In Lunar Phase Shift, Zibai's fourth normal attack SHALL deal its second hit, an extra instance of Geo DMG, only while the team is at Ascendant Gleam.

#### Scenario: Ascendant Gleam lands the extra instance

- **GIVEN** Zibai is in Lunar Phase Shift and the team is at Ascendant Gleam
- **WHEN** her fourth normal attack lands
- **THEN** both of its hits land

#### Scenario: Without Ascendant Gleam only the first hit lands

- **GIVEN** Zibai is in Lunar Phase Shift and the team is not at Ascendant Gleam
- **WHEN** her fourth normal attack lands
- **THEN** only its first hit lands

### Requirement: Constellation 2 raises Lunar-Crystallize DMG in the shift

From Constellation 2, while Zibai's Lunar Phase Shift stands, every party member's Lunar-Crystallize DMG SHALL be raised by 30%.

#### Scenario: A Lunar-Crystallize in the shift is raised

- **GIVEN** Zibai has Constellation 2 and is in Lunar Phase Shift
- **WHEN** a party member triggers Lunar-Crystallize
- **THEN** that Lunar-Crystallize DMG is raised by 30%

#### Scenario: Outside the shift nothing is raised

- **GIVEN** Zibai has Constellation 2 and is not in Lunar Phase Shift
- **WHEN** a party member triggers Lunar-Crystallize
- **THEN** its DMG is not raised

### Requirement: Unbuilt Zibai effects

Zibai's Constellations 1, 4 and 6 SHALL NOT take effect.

#### Scenario: Unbuilt constellations do nothing

- **GIVEN** Zibai has Constellation 1, 4 or 6 unlocked
- **WHEN** the player fights with Zibai
- **THEN** that constellation has no effect
