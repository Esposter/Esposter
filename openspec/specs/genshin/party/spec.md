## Purpose

The player's party as the game keeps it — up to four characters in each team Party Setup holds, one team deployed and one of its members on the field.

## Requirements

### Requirement: A team holds up to four characters, one each

A team SHALL hold up to four characters, each character at most once.

#### Scenario: Team set with its members

- **GIVEN** a team in Party Setup
- **WHEN** its members are set
- **THEN** each character appears in the team once
- **AND** the team holds no more than four characters

### Requirement: The deployed team's first member stands on the field

The deployed team's first member SHALL stand on the field.

#### Scenario: Team deployed

- **GIVEN** a team with standing members
- **WHEN** the team is deployed
- **THEN** its first member stands on the field

### Requirement: A new player's party starts with four default teams

A new player's party SHALL start with the four default teams, named Party 1 to Party 4, with the first deployed and its first member on the field.

#### Scenario: New player's party created

- **GIVEN** a new player's party is created
- **WHEN** the player first opens Party Setup
- **THEN** the teams Party 1 to Party 4 are shown
- **AND** Party 1 is deployed with its first member on the field

### Requirement: A member's key switches it onto the field past the cooldown

A party member's key SHALL switch that member onto the field when the member is in the deployed team and the switch cooldown since the last switch has passed.

#### Scenario: Key switches a member in

- **GIVEN** a standing member in the deployed team and no switch in the last second
- **WHEN** the player presses that member's key
- **THEN** the member takes the field

#### Scenario: Switch within the cooldown

- **GIVEN** a switch was made less than a second ago
- **WHEN** the player presses another member's key
- **THEN** the switch is refused for cooldown

### Requirement: A switch never brings on a fallen member

A switch SHALL NOT bring on a character who is down.

#### Scenario: Fallen member's key pressed

- **GIVEN** the member in that slot is down
- **WHEN** the player presses its key
- **THEN** the switch is refused because the character is down

### Requirement: A switch leaves an empty slot or the member on the field unchanged

A switch SHALL leave the field unchanged for an empty slot or the member already on the field.

#### Scenario: Empty slot or member already on the field

- **GIVEN** the key's slot is empty or holds the member already on the field
- **WHEN** the player presses the key
- **THEN** the field is unchanged

### Requirement: Left Alt with a member's key uses that member's burst

Left Alt with a party member's key SHALL use that member's burst once the member is on the field.

#### Scenario: Burst on switch

- **GIVEN** a standing member in the deployed team and no cooldown running
- **WHEN** the player presses Left Alt with that member's key
- **THEN** the member takes the field
- **AND** the member uses its burst

### Requirement: A refused switch uses no burst

A refused switch SHALL use no burst.

#### Scenario: Refused switch uses no burst

- **GIVEN** a switch that is refused for cooldown
- **WHEN** the player presses Left Alt with that member's key
- **THEN** no burst is used

### Requirement: A character keeps its own HP, energy and cooldowns whichever team holds it

A character SHALL keep its own HP as a share of its Max HP, its energy toward its burst and its skill and burst cooldowns, whichever team holds it.

#### Scenario: Character moved between teams

- **GIVEN** a character with partial HP, energy and a running cooldown
- **WHEN** the character is moved into another team
- **THEN** its HP, energy and cooldowns are unchanged
- **AND** its HP keeps its share as its Max HP changes

### Requirement: A member who falls leaves the field to the next standing member

When the member on the field falls, the next standing member of the deployed team SHALL take the field.

#### Scenario: Member on the field falls

- **GIVEN** the member on the field is taken to no HP
- **WHEN** the member falls
- **THEN** the member is down and loses its energy
- **AND** the next standing member of the deployed team takes the field

### Requirement: A fallen deployed team is revived at 35 percent and jumped to the nearest waypoint

A deployed team whose members have all fallen SHALL be revived at 35 percent of each member's Max HP and jumped to the nearest unlocked Teleport Waypoint to the body.

#### Scenario: Whole team fallen

- **GIVEN** every member of the deployed team is down
- **WHEN** the team is revived
- **THEN** each fallen member is revived at 35 percent of its Max HP
- **AND** the team is jumped to the nearest unlocked Teleport Waypoint to the body

#### Scenario: No waypoint unlocked

- **GIVEN** every member of the deployed team is down and no Teleport Waypoint is unlocked
- **WHEN** the team is revived
- **THEN** the team is revived where it fell

### Requirement: A drowning takes every member's energy and a tenth of its Max HP

A drowning SHALL take every member's energy and a tenth of each member's Max HP.

#### Scenario: Player drowns

- **GIVEN** the party is drowning
- **WHEN** the drowning takes effect
- **THEN** every member loses all its energy
- **AND** every member loses a tenth of its Max HP

### Requirement: A team is refused deployment with no members

A team SHALL be refused deployment when it has no members.

#### Scenario: Empty team deployed

- **GIVEN** a team with no members
- **WHEN** the player deploys it
- **THEN** the deployment is refused as an empty team

### Requirement: A team is refused deployment when all its members are down

A team SHALL be refused deployment when all its members are down.

#### Scenario: Team of fallen members deployed

- **GIVEN** a team whose members are all down
- **WHEN** the player deploys it
- **THEN** the deployment is refused because the team is down

### Requirement: Teams are added under the game's limit

The player SHALL be able to add a team, up to fifteen teams. An added team has no name of its own and shows the game's standing-by text in the reader's language until it is renamed.

#### Scenario: Team added

- **GIVEN** fewer than fifteen teams exist
- **WHEN** the player adds a team
- **THEN** the team has no name of its own and shows the game's standing-by text in the reader's language until it is renamed

#### Scenario: Sixteenth team refused

- **GIVEN** fifteen teams exist
- **WHEN** the player adds a team
- **THEN** the addition is refused as full

### Requirement: Teams are disbanded, the defaults and the deployed team kept

The player SHALL be able to disband a team, with the four default teams and the deployed team kept.

#### Scenario: Team disbanded

- **GIVEN** the player disbands a team that is neither a default team nor the deployed one
- **WHEN** the disbanding completes
- **THEN** the team is removed
- **AND** the four default teams and the deployed team remain

### Requirement: Teams are renamed

The player SHALL be able to rename a team.

#### Scenario: Team renamed to an empty name

- **GIVEN** a team the player has renamed
- **WHEN** the player renames it to an empty name
- **THEN** the team takes back its own name

### Requirement: Elements shared by two or more members give their Elemental Resonance

A full team's elements SHALL give each element that two or more members share its Elemental Resonance.

#### Scenario: Two members share an element

- **GIVEN** a full deployed team with two Pyro members
- **WHEN** the team's resonances are read
- **THEN** the Pyro Elemental Resonance is given

#### Scenario: Team not full

- **GIVEN** a deployed team with fewer than four members
- **WHEN** the team's resonances are read
- **THEN** no resonance is given

#### Scenario: Stat resonance applied

- **GIVEN** the Pyro Elemental Resonance is given to the deployed team
- **WHEN** each member's attributes are read
- **THEN** every member of the deployed team has its ATK raised by 25 percent

### Requirement: Four different elements give the Protective Canopy

A full team's four different elements SHALL give the Protective Canopy.

#### Scenario: Four different elements

- **GIVEN** a full deployed team whose four members have four different elements
- **WHEN** the team's resonances are read
- **THEN** the Protective Canopy is given and no other resonance is given

### Requirement: Enduring Rock lowers a struck enemy's Geo resistance while a shield holds

While a shield is up on a Geo team with the Enduring Rock resonance, the team's hits SHALL deal 15 percent more damage, and each enemy struck SHALL lose 20 percent of its Geo resistance for 15 seconds.

#### Scenario: Shield up on a Geo team

- **GIVEN** a Geo team with the Enduring Rock resonance and a live shield
- **WHEN** the team strikes an enemy
- **THEN** the hit deals 15 percent more damage
- **AND** the enemy loses 20 percent of its Geo resistance for 15 seconds before the hit's damage is read

#### Scenario: No shield up

- **GIVEN** a Geo team with the Enduring Rock resonance and no live shield
- **WHEN** the team strikes an enemy
- **THEN** no extra damage and no lost resistance apply

### Requirement: Sprawling Greenery gives Elemental Mastery after each reaction

With the Sprawling Greenery resonance, each reaction a strike triggers SHALL give every party member Elemental Mastery for six seconds, 30 after Burning, Quicken, Bloom or Lunar-Bloom and 20 after Aggravate, Spread, Hyperbloom or Burgeon.

#### Scenario: Reaction triggered by a strike

- **GIVEN** a Dendro team with the Sprawling Greenery resonance
- **WHEN** a strike triggers a Burning reaction
- **THEN** every party member gains 30 Elemental Mastery for six seconds

#### Scenario: Reaction of the lesser kind

- **GIVEN** a Dendro team with the Sprawling Greenery resonance
- **WHEN** a strike triggers a Spread reaction
- **THEN** every party member gains 20 Elemental Mastery for six seconds

### Requirement: Impetuous Winds shortens a skill's cooldown

With the Impetuous Winds resonance, a skill's cooldown SHALL be five percent shorter.

#### Scenario: Skill started on an Anemo team

- **GIVEN** an Anemo team with the Impetuous Winds resonance
- **WHEN** a skill starts its cooldown
- **THEN** the cooldown is five percent shorter

### Requirement: Impetuous Winds speeds the on-field character's movement

With the Impetuous Winds resonance, the on-field character's walking, running, sprinting and dashing SHALL be ten percent faster.

#### Scenario: On-field character moves

- **GIVEN** the on-field character with the Impetuous Winds resonance
- **WHEN** the character walks, runs, sprints or dashes
- **THEN** its speed is ten percent higher

### Requirement: Impetuous Winds cuts each stamina spend

With the Impetuous Winds resonance, each stamina spend SHALL be 15 percent lower while the on-field character carries Anemo's resonance.

#### Scenario: Stamina spent

- **GIVEN** the on-field character carries Anemo's resonance
- **WHEN** the character spends stamina
- **THEN** each stamina spend is 15 percent lower

### Requirement: Each combat HP change is recorded for the character kits

Every HP change made in combat SHALL be recorded for the character kits.

#### Scenario: Combat heal recorded

- **GIVEN** a heal in combat restores HP to a member
- **WHEN** the heal takes effect
- **THEN** the change is recorded with its member, its share and the character whose kit made it

### Requirement: A revive or a statue's heal is not recorded for the character kits

A revive or a statue's heal SHALL NOT be recorded for the character kits.

#### Scenario: Statue heal not recorded

- **GIVEN** a statue heals a member out of combat
- **WHEN** the heal takes effect
- **THEN** no change is recorded for the kits

### Requirement: Only the character on the field takes an enemy's strike

Only the character on the field SHALL take an enemy's strike, while the other members' HP falls only by a drowning.

#### Scenario: Enemy strikes the party

- **GIVEN** an enemy strikes the party
- **WHEN** the strike lands
- **THEN** only the character on the field loses HP

### Requirement: The HUD redraws as the party changes

The world's HUD SHALL redraw as members' HP, energy and cooldowns change and as the teams change.

#### Scenario: Member's HP falls

- **GIVEN** the HUD shows a member's HP
- **WHEN** the member's HP changes
- **THEN** the HUD redraws the member's HP

## Sources

- [Controls](https://genshin-impact.fandom.com/wiki/Controls), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Controls.json`, lines 143 and 144: "Switch to Party Member and Use Elemental Burst" is bound to Left Alt with a party member's key.
- [Party](https://genshin-impact.fandom.com/wiki/Party), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Party.json`, line 8: the cooldown for switching between characters is 1 second.
- [Fallen Character](https://genshin-impact.fandom.com/wiki/Fallen_Character), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Fallen_Character.json`: the party respawns at the nearest Teleport Waypoint with 35% HP remaining (line 54), and drowning makes every character lose 10% of its maximum HP and resets its energy (line 393).
- [Energy](https://genshin-impact.fandom.com/wiki/Energy), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Energy.json`, line 17: a drowning takes all the energy of the whole team.
- [Statue of The Seven](https://genshin-impact.fandom.com/wiki/Statue_of_The_Seven), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Statue_of_The_Seven.json`, line 44: auto-recover revives fallen characters at 35% of their maximum HP.
- [Team Bonus](https://genshin-impact.fandom.com/wiki/Team_Bonus), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Team_Bonus.json`, line 51: Impetuous Winds shortens a skill's cooldown by 5% and lowers stamina consumption by 15%, and [Stamina](https://genshin-impact.fandom.com/wiki/Stamina), cached at `{cache-root}/genshin-wiki/Page_Stamina.json`, line 43, gives the same 15%.
- `packages/genshin-world/src/services/party/constants.ts`, `PARTY_SWITCH_COOLDOWN_SECONDS`, `IMPETUOUS_WINDS_SKILL_COOLDOWN_MULTIPLIER`, `IMPETUOUS_WINDS_STAMINA_CONSUMPTION_MULTIPLIER`, `REVIVE_HEALTH_SHARE` and `DROWN_HEALTH_SHARE_LOSS`: the switch cooldown, the two Impetuous Winds factors, and the shares the revive and the drowning use.
- `packages/genshin-world/src/services/party/switchPartyMember.ts`'s `switchPartyMember` refuses a switch before the field changes. `packages/genshin-world/src/components/World/Character/Index.vue`'s `fixedStepLoop`, at `isBurstPressed`, uses the burst only when the member the chord names is already on the field, so a refused switch uses none. `packages/genshin-world/src/composables/useWorldCombat.ts`'s party-switch step makes the switch from the chord.
- `packages/genshin-world/src/models/party/Party.ts`'s `Party`, and `packages/genshin-world/src/models/party/PartyMember.ts`'s `PartyMember`, with `packages/genshin-world/src/services/party/setPartyTeamCharacters.ts`'s `setPartyTeamCharacters`: each character's HP share, energy and cooldowns are kept by its id, so a move between teams changes none of them.
- `packages/genshin-world/src/components/World/Session/Index.vue`, its `onPartyRevived` option, which `packages/genshin-world/src/composables/useWorldCombat.ts` calls when a fallen team is revived: a revived team jumps to the nearest unlocked Teleport Waypoint, and stays where it fell when none is unlocked.
- `packages/genshin-world/src/services/statue/healPartyMemberWithPower.ts`'s `healPartyMemberWithPower`, and `packages/genshin-world/src/services/statue/autoRecoverParty.ts`'s `autoRecoverParty`: a statue's heal and revive add no entry to the party's `step.healthChanges`, which `packages/genshin-world/src/services/kit/stepActiveKit.ts`'s `stepActiveKit` sends to the kits.
- `packages/genshin-world/src/composables/useWorldCombat.ts`'s `strikeParty`, and `packages/genshin-world/src/services/kit/strikePartyMember.ts`'s `strikePartyMember`: an enemy's strike lands on the active combatant, the character on the field.
- `packages/genshin-world/src/services/party/createParty.ts`'s `createParty`: a new party's first team is deployed with its first member on the field.
