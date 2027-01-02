## Purpose

Each character's Friendship Level read from the Companionship EXP it has earned, the game's own level table (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarFettersLevelExcelConfigData.json`), and the Original Resin claims giving that EXP to the deployed team but the Traveler, with the Serenitea Pot dialogue and the namecard's art and description still unopened.

## Requirements

### Requirement: Each character's Friendship Level

Each character's Friendship Level SHALL be the number of the game's levels its total Companionship EXP has reached.

#### Scenario: A total of 1,000 EXP reaches level 2

- **GIVEN** a character has 1,000 total Companionship EXP
- **WHEN** its Friendship Level is read
- **THEN** the level is 2

#### Scenario: A total below the first level's total is level 1

- **GIVEN** a character has less than 1,000 total Companionship EXP
- **WHEN** its Friendship Level is read
- **THEN** the level is 1

### Requirement: Reward claims recover after a failed level read

The world SHALL retry failed Friendship level and namecard reads independently after a delay while the session is active. A refused claim SHALL never be replayed automatically.

#### Scenario: A missing namecard table recovers independently

- **GIVEN** the world has received the levels but the namecard request failed
- **WHEN** the retry succeeds
- **THEN** the namecards become available without requesting the levels again

#### Scenario: Connectivity returns

- **GIVEN** the level table failed to load and the player could not claim a reward
- **WHEN** a later read succeeds in the same session
- **THEN** the player can claim the reward once without restarting the world
- **AND** the earlier attempt grants nothing

#### Scenario: Leaving during an outage

- **GIVEN** a failed level read is waiting to retry
- **WHEN** the player leaves the world
- **THEN** the pending retry is cancelled

### Requirement: A Companionship EXP claim

A Companionship EXP claim SHALL grant its full amount to every deployed character except the Traveler.

#### Scenario: The Traveler gains nothing from a claim

- **GIVEN** the Traveler is in the deployed team
- **WHEN** a claim grants Companionship EXP
- **THEN** the Traveler gains no Companionship EXP
- **AND** every other deployed character gains the full amount

#### Scenario: A fallen member still gains the full amount

- **GIVEN** a deployed character has fallen
- **WHEN** a claim grants Companionship EXP
- **THEN** that character still gains the full amount

### Requirement: A character's total Companionship EXP

A character's total Companionship EXP SHALL stop at the top level's total.

#### Scenario: A character at the top level gains nothing more

- **GIVEN** a character is at the top Friendship Level
- **WHEN** a claim grants it Companionship EXP
- **THEN** it gains nothing

#### Scenario: A claim that would pass the top is cut short

- **GIVEN** a character is just below the top Friendship Level
- **WHEN** a claim would take its total past the top level's
- **THEN** its total stops at the top level's

### Requirement: A character

A character SHALL hold its namecard once its total reaches the level its namecard row names, which is level 10 for every namecard in the dump.

#### Scenario: Reaching level 10 holds the namecard

- **GIVEN** a character's total reaches level 10
- **WHEN** its profile is shown
- **THEN** its namecard is held and shown by its name

#### Scenario: Below level 10 the namecard is not held

- **GIVEN** a character's total is below level 10
- **WHEN** its profile is shown
- **THEN** its namecard is not held

## Sources

- The wiki's Companionship EXP page, `{cache-root}/genshin-wiki/Page_Companionship_EXP.json`: every character in the current party receives the full amount regardless of whether it is fallen, the Traveler excepted, and its sources list the Original Resin claims at Ley Line Outcrops, Normal Bosses, Weekly Bosses and Challenge Domains. The Traveler's exclusion is held in code by `packages/genshin-world/src/services/friendship/gainCompanionshipExp.ts`'s `gainCompanionshipExp`.
