## Purpose

Danica's kit as built: four strikes, the held spin, plunges, the Storm Anchor with its two Attendant Forms, and Rite to Cleanse the World, with the timings and reaches provisional.

## Requirements

### Requirement: The Storm Anchor

Scouring Anchor SHALL set down a Storm Anchor that follows the active character for 25 seconds, and a recast SHALL leave its seconds as they are.

#### Scenario: Danica fights with the anchor

- **WHEN** Danica uses Scouring Anchor and stays on the field
- **THEN** their four strikes deal Electro DMG, and no charged attack or plunge starts while the anchor stands

#### Scenario: A teammate's Electro or Cryo hit

- **WHEN** the active teammate's Electro or Cryo attack hits an enemy while the anchor stands
- **THEN** the anchor lands one coordinated attack, and no further one comes for 1.5 seconds

### Requirement: Will to Cleanse

Danica SHALL gain 50 Will to Cleanse for the active teammate's Electro or Cryo hit and 25 for each anchor attack that hits, up to 100, while the Storm Anchor stands. Whether what one anchor gathered carries over to the next is provisional: the game's text is silent on it, so the scenario below is the built rule and not a settled one.

#### Scenario: A new anchor starts with no Will to Cleanse (provisional)

- **GIVEN** an anchor that ended with some Will to Cleanse gathered
- **WHEN** Danica sets down another
- **THEN** they have none

#### Scenario: Will to Protect

- **WHEN** Danica comes on the field with 100 Will to Cleanse outside Maid: Cleaner
- **THEN** the team is shielded, the anchor's 25 seconds start again, and Danica enters Maid: Royal Guard

#### Scenario: Will to Purge

- **WHEN** Danica uses their skill on the field with 100 Will to Cleanse outside Maid: Royal Guard
- **THEN** Will to Purge deals Stellar-Conduct DMG, their string starts one attack later, and the fifth use destroys the anchor

### Requirement: Rite to Cleanse the World

Danica's burst SHALL land five Electro hits, and under Radiance: Stellar-Conduct SHALL add Stellar-Conduct DMG to the first and fifth and enhance the form Danica is in for 20 seconds.

#### Scenario: The burst in Maid: Royal Guard

- **WHEN** Danica uses the burst in Maid: Royal Guard under Radiance: Stellar-Conduct
- **THEN** every party member's ATK rises by a share of Danica's, up to its maximum

### Requirement: Unbuilt effects

Constellation 2 and Constellation 4's Energy SHALL have no effect yet.

#### Scenario: Constellation 2

- **WHEN** Danica has Constellation 2 and sets down the Storm Anchor
- **THEN** no party member gains Raise a Chorus
