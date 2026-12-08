## Purpose

Odette's kit as built: her five strikes, charged attack, plunges, Adagio's press and Presto's four hits, with the timings and hitmarks provisional, the Polestar Field and the Stellar Vortex placed for the combat's Stellar reactions, and her Dance Double with its skill recast. Her constellations and her burst's Stellar Glimmer damage are not built.

## Requirements

### Requirement: Odette's strikes, charged attack and plunges

Odette's five strikes, charged attack and plunges SHALL land on provisional timings on the enemies within reach.

#### Scenario: Five strikes in sequence

- **WHEN** the player uses normal attack five times in a row
- **THEN** the five strikes land in order on provisional timings

#### Scenario: Plunge lands on the enemies in reach

- **WHEN** the player starts a plunge attack
- **THEN** the plunge lands on the enemies within reach at a provisional timing

### Requirement: Adagio's press

Odette's elemental skill SHALL deal its press hit on the enemies within reach.

#### Scenario: Skill deals one hit

- **WHEN** the player presses Odette's elemental skill
- **THEN** one Ice hit lands on the enemies within reach at a provisional timing

### Requirement: Presto's four hits

Odette's elemental burst SHALL deal its four hits on the enemies within reach.

#### Scenario: Burst deals four hits

- **WHEN** the player casts Odette's elemental burst
- **THEN** four hits land on the enemies within reach, the last one as Ice

### Requirement: A Stellar-Conduct leaves a Polestar Field

A Stellar-Conduct triggered by any party member SHALL leave a Polestar Field of radius 15 at the body, for 7 seconds, and a standing field the body is inside SHALL be refreshed rather than doubled, while one triggered with the body inside none SHALL leave a new field beside it. The reaction path places it for any enabler's Stellar-Conduct, so no kit carries a copy of it.

#### Scenario: Stellar-Conduct places a Polestar Field

- **WHEN** a Stellar-Conduct is triggered and no Polestar Field stands
- **THEN** a Polestar Field stands at the body for 7 seconds

#### Scenario: Stellar-Conduct refreshes a standing field

- **WHEN** a Stellar-Conduct is triggered with the body inside a standing Polestar Field
- **THEN** the field's time is set back to 7 seconds, and no second field stands

### Requirement: A Polestar Field lowers the Physical RES of enemies inside it

While it stands, an enemy inside it SHALL have its Physical RES lowered by 40%.

#### Scenario: an enemy inside a standing field loses 40% Physical RES

- **WHEN** a Polestar Field stands and an enemy is inside it
- **THEN** the enemy's Physical RES is 40% lower, and an enemy outside the field is unchanged

### Requirement: The body's DMG Bonus follows the recorded hits in a Polestar Field

A Cryo or Electro applied to an enemy inside it SHALL be a recorded hit, and each 4 seconds the body standing inside SHALL have its Cryo and Electro DMG Bonus set to 20%, or to 28% and 1% for each recorded hit (up to 12) of the last 4 seconds.

#### Scenario: a recorded hit raises the next 4 seconds' DMG Bonus

- **WHEN** a Cryo is applied to an enemy inside a Polestar Field, and the field's next tick passes with the body inside it
- **THEN** the body's Cryo and Electro DMG Bonus is 29% for the 4 seconds that follow

#### Scenario: an application outside the field, or of another element, is not recorded

- **WHEN** a Cryo is applied to an enemy outside the field, or a Pyro is applied to an enemy inside it, and a tick passes with the body inside
- **THEN** the body's Cryo and Electro DMG Bonus stays at 20% for the 4 seconds that follow

### Requirement: The body inside a Polestar Field puts the team in Radiance

While the body stands inside it, every deployed member SHALL be in Radiance: Stellar-Conduct, carrying the field's count of the last 4 seconds, and SHALL stay in it for 4 seconds after the body leaves.

#### Scenario: the body inside the field puts every deployed member in Radiance: Stellar-Conduct

- **WHEN** a Polestar Field stands and the body stands inside it
- **THEN** every deployed member is in Radiance: Stellar-Conduct, and a member is in it only while the body stands inside or for 4 seconds after

### Requirement: A Stellar Swirl leaves one Stellar Vortex and deals its Anemo instance

While Odette is deployed, a Stellar Swirl triggered by any party member SHALL leave one Stellar Vortex, for 181 frames, and a standing vortex SHALL NOT be doubled. A Stellar Swirl also SHALL deal its Anemo instance at a coefficient of 0.75 to its target.

#### Scenario: Stellar Swirl places a Stellar Vortex

- **WHEN** a Stellar Swirl is triggered while Odette is deployed and no Stellar Vortex stands
- **THEN** a Stellar Vortex stands for 181 frames

#### Scenario: Other reactions place nothing

- **WHEN** a Melt, or a Swirl of another element, is triggered while Odette is deployed
- **THEN** no Polestar Field and no Stellar Vortex is placed

### Requirement: A further Stellar Swirl adds a stack to the vortex

A further Stellar Swirl while it stands SHALL add a stack without renewing its 181 frames, and the sixth stack SHALL explode it at once.

#### Scenario: the third Stellar Swirl levels a vortex up

- **WHEN** a Stellar Swirl is triggered on a standing vortex with two stacks
- **THEN** the vortex has three stacks

#### Scenario: three more Stellar Swirls explode a vortex at once

- **WHEN** three Stellar Swirls are triggered after the vortex has three stacks
- **THEN** the vortex explodes at once, and no vortex stands

### Requirement: A vortex that runs out explodes

A vortex that runs out SHALL explode for Cryo damage to each enemy within its radius, which is 6, or 8 from its third stack, at a coefficient of 2 for its first two stacks and 3 from the third.

#### Scenario: a vortex that runs out explodes

- **WHEN** a Stellar Vortex runs out with stacks standing
- **THEN** it explodes for Cryo damage at the coefficient of its stacks, over the radius they set

### Requirement: A Stellar Jubilee enables both Stellar reactions

While Odette is deployed, her Stellar Jubilee passive SHALL enable Stellar-Conduct and Stellar Swirl for her party, each once however many passives enable it.

#### Scenario: a Stellar Jubilee passive enables both reactions for its party

- **WHEN** Odette is deployed
- **THEN** a Superconduct becomes a Stellar-Conduct and a Cryo Swirl becomes a Stellar Swirl for the party

### Requirement: Her skill and burst summon a Dance Double

Odette's elemental skill and elemental burst SHALL each summon a Dance Double, which attacks Plume and Wing in turn while it stands, and her skill recast SHALL restart a standing one.

#### Scenario: Skill summons a Dance Double

- **WHEN** the player presses Odette's elemental skill
- **THEN** a Dance Double is summoned, and it attacks in turn at provisional timings

#### Scenario: Skill recast restarts a standing Dance Double

- **WHEN** the player uses Odette's skill recast while a Dance Double stands
- **THEN** the Dance Double restarts on a Plume from the recast

### Requirement: Unbuilt effects

Odette's Constellation 1, 2, 4 and 6 effects and her burst's extra Stellar Glimmer damage SHALL NOT take effect.

#### Scenario: Constellations and Stellar Glimmer damage do nothing

- **WHEN** the player casts Odette's elemental burst at any constellation
- **THEN** no constellation effect applies, and no Stellar Glimmer damage is added to its hits
