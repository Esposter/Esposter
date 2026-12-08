## Purpose

Arlecchino's kit as built: her six strikes, charged attack, collision and two plunges, All Is Ash's Spike and Cleave, Balemoon Rising, the Blood-Debt Directive that the Cleave marks and the burst absorbs, Constellations 2 and 4 on the absorb, Constellation 6's CRIT on her Normal Attacks and Balemoon Rising, and its added damage on Balemoon Rising. Her Bond of Life strikes, her HP-debt heal and Constellation 1 are not built.

## Requirements

### Requirement: Arlecchino's six strikes deal physical damage at their hitmarks

Arlecchino's six strikes SHALL deal physical damage, each strike's reach SHALL be its offset from her body plus its radius, and her fourth strike SHALL deal two hits at 24 and 35 frames.

#### Scenario: The fourth strike lands two hits

- **GIVEN** Arlecchino performs her fourth strike
- **WHEN** its animation plays through
- **THEN** it deals its first hit at 24 frames and its second at 35 frames

#### Scenario: A strike reaches its offset and radius

- **GIVEN** Arlecchino performs a strike with an offset hitbox
- **WHEN** the strike is checked for enemies in reach
- **THEN** enemies within the offset plus the radius are struck

### Requirement: Arlecchino's charged attack costs 25 stamina and strikes at 37 frames

Arlecchino's charged attack SHALL strike at 37 frames of its 60 frame animation and SHALL cost 25 stamina.

#### Scenario: The charged attack costs stamina when performed

- **GIVEN** Arlecchino has at least 25 stamina
- **WHEN** she performs her charged attack
- **THEN** 25 stamina is spent

### Requirement: Arlecchino's plunges land at 47 and 48 frames with their poise

Arlecchino's low and high plunges SHALL land at 47 and 48 frames with poise of 100 and 150, and her collision SHALL be queued 41 frames into a plunge.

#### Scenario: The high plunge carries more poise than the low plunge

- **GIVEN** Arlecchino performs a low plunge and then a high plunge
- **WHEN** each plunge lands
- **THEN** the high plunge carries the greater poise

### Requirement: Balemoon Rising strikes once at 110 frames

Balemoon Rising SHALL strike once at 110 frames of its 146 frame animation.

#### Scenario: Balemoon Rising strikes at 110 frames

- **GIVEN** Arlecchino uses Balemoon Rising
- **WHEN** the animation reaches 110 frames
- **THEN** it strikes once

### Requirement: Balemoon Rising costs 60 energy

Balemoon Rising SHALL cost 60 energy.

#### Scenario: Balemoon Rising is refused without enough energy

- **GIVEN** Arlecchino has less than 60 energy
- **WHEN** she tries to use Balemoon Rising
- **THEN** the burst is not used

### Requirement: Balemoon Rising has a cooldown of 15 seconds

Balemoon Rising SHALL have a cooldown of 15 seconds.

#### Scenario: Balemoon Rising goes on cooldown

- **GIVEN** Arlecchino has just used Balemoon Rising
- **WHEN** the burst is checked again within 15 seconds
- **THEN** it is not available

### Requirement: Balemoon Rising resets her skill's cooldown

Balemoon Rising SHALL reset Arlecchino's skill cooldown 107 frames after it starts, so the skill is ready again at that point.

#### Scenario: her burst resets her skill's cooldown 107 frames after it starts

- **GIVEN** Arlecchino's skill is on cooldown
- **WHEN** Balemoon Rising's animation reaches 107 frames
- **THEN** her skill's cooldown is zero

### Requirement: Arlecchino's skill has a cooldown of 30 seconds

Arlecchino's elemental skill SHALL have a cooldown of 30 seconds.

#### Scenario: The skill cannot be used again within its cooldown

- **GIVEN** Arlecchino has just used her skill
- **WHEN** she tries to use it again within 30 seconds
- **THEN** the skill is not available

### Requirement: The Cleave marks enemies with a Blood-Debt Directive that the burst absorbs

The Cleave's final hit SHALL mark each enemy it strikes with a Blood-Debt Directive for 30 seconds, and Balemoon Rising SHALL absorb the directives of the enemies in its area 22 frames after it starts.

#### Scenario: The Cleave marks each enemy it strikes

- **GIVEN** Arlecchino uses her Cleave and it strikes an enemy
- **WHEN** its final hit lands
- **THEN** the enemy carries a Blood-Debt Directive for 30 seconds

#### Scenario: Balemoon Rising absorbs a marked enemy's directive

- **GIVEN** an enemy in Balemoon Rising's area carries a Blood-Debt Directive
- **WHEN** the burst's absorb runs 22 frames after it starts
- **THEN** the enemy no longer carries the directive

### Requirement: Constellation 6 raises her Normal Attack and Balemoon Rising CRIT for 20 seconds after All Is Ash

From Constellation 6, Arlecchino's Normal Attacks and Balemoon Rising SHALL have 10% more CRIT Rate and 70% more CRIT DMG for 20 seconds after she uses All Is Ash.

#### Scenario: A Normal Attack gains CRIT after All Is Ash

- **GIVEN** Arlecchino has Constellation 6 and has just used All Is Ash
- **WHEN** she lands a Normal Attack within 20 seconds
- **THEN** the strike has 10% more CRIT Rate and 70% more CRIT DMG

#### Scenario: Balemoon Rising gains CRIT while the bonus runs

- **GIVEN** Arlecchino has Constellation 6 and her bonus is running
- **WHEN** Balemoon Rising strikes
- **THEN** the strike has 10% more CRIT Rate and 70% more CRIT DMG

#### Scenario: Below Constellation 6 no CRIT is gained

- **GIVEN** Arlecchino has Constellation 5 and has just used All Is Ash
- **WHEN** she lands a Normal Attack
- **THEN** the strike gains no CRIT from Constellation 6

### Requirement: The Constellation 6 bonus starts at most once every 15 seconds

The Constellation 6 bonus SHALL start at most once every 15 seconds.

#### Scenario: The bonus starts at most once every 15 seconds

- **GIVEN** the bonus started less than 15 seconds ago
- **WHEN** Arlecchino uses All Is Ash again
- **THEN** the bonus is not restarted, and runs out 20 seconds after it first started

### Requirement: Constellation 6 adds damage to Balemoon Rising from her HP debt

From Constellation 6, Balemoon Rising SHALL add to its base damage 7 times Arlecchino's ATK times her HP debt as a share of her Max HP, read as the strike lands.

#### Scenario: Balemoon Rising gains from her HP debt at Constellation 6

- **GIVEN** Arlecchino has Constellation 6 and HP debt of half her Max HP
- **WHEN** Balemoon Rising strikes an enemy
- **THEN** the strike gains 3.5 times her ATK in base damage

#### Scenario: Balemoon Rising gains nothing without HP debt

- **GIVEN** Arlecchino has Constellation 6 and no HP debt
- **WHEN** Balemoon Rising strikes an enemy
- **THEN** the strike gains no base damage from Constellation 6

#### Scenario: Balemoon Rising gains nothing below Constellation 6

- **GIVEN** Arlecchino has Constellation 5 and HP debt of half her Max HP
- **WHEN** Balemoon Rising strikes an enemy
- **THEN** the strike gains no base damage from Constellation 6

### Requirement: Constellation 2 queues Balemoon Bloodfire when a level 2 directive is absorbed

From Constellation 2 on Ascension 1 or above, a Blood-Debt Directive is level 2, and absorbing a level 2 directive SHALL queue Balemoon Bloodfire, a Pyro hit of 900% on the primary target within a circle of radius 6.5 metres about it, at most once every 10 seconds.

#### Scenario: An absorbed level 2 directive queues Balemoon Bloodfire

- **GIVEN** Arlecchino has Constellation 2 and Ascension 1, and her Cleave has marked an enemy
- **WHEN** Balemoon Rising absorbs that directive
- **THEN** a Pyro hit of 900% is queued on the primary target

#### Scenario: A level 1 directive queues no hit

- **GIVEN** Arlecchino has Constellation 2 and Ascension 0, and her Cleave has marked an enemy
- **WHEN** Balemoon Rising absorbs that directive
- **THEN** no Balemoon Bloodfire hit is queued

#### Scenario: Balemoon Bloodfire waits 10 seconds between hits

- **GIVEN** Balemoon Bloodfire was queued less than 10 seconds ago
- **WHEN** another level 2 directive is absorbed
- **THEN** no further hit is queued

### Requirement: Constellation 4 gives Energy and cuts the burst's cooldown when a directive is absorbed

From Constellation 4, absorbing a Blood-Debt Directive SHALL give Arlecchino 15 Energy and cut her burst's cooldown by 2 seconds, at most once every 10 seconds.

#### Scenario: An absorb gives Energy and cuts the burst's cooldown

- **GIVEN** Arlecchino has Constellation 4 and her burst is on cooldown
- **WHEN** Balemoon Rising absorbs a directive
- **THEN** she gains 15 Energy and her burst's cooldown is 2 seconds shorter

#### Scenario: A second absorb within 10 seconds gives nothing

- **GIVEN** an absorb gave Energy and cut the cooldown less than 10 seconds ago
- **WHEN** another directive is absorbed
- **THEN** she gains no Energy and her burst's cooldown is unchanged

### Requirement: Unbuilt effects

Constellation 1 SHALL NOT take effect.

#### Scenario: Constellation 1 changes no strike

- **GIVEN** Arlecchino has Constellation 1
- **WHEN** she strikes an enemy with any of her attacks
- **THEN** the strike carries no Masque of the Red Death damage
