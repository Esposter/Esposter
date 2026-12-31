## Purpose

Genshin's Adventurer Handbook as built — F1's screen, an open book with the game's six tabs down its left edge in the English client's order `{data-root}/genshin-parity/references/handbook-experience.png`, each named in the game's own words `{data-root}/genshin-dump-backup-6.6/TextMap/TextMap_MediumEN.json`, and its Experience page measured off the wiki's screenshot of the English client `{data-root}/genshin-parity/references/handbook-experience.png`.

## Requirements

### Requirement: Six tabs listed in the English client's order

The Adventurer Handbook SHALL list its six tabs down its left edge in the English client's order, each named in the game's own words.

#### Scenario: Tabs read top to bottom

- **GIVEN** the Adventurer Handbook is open
- **WHEN** its tabs are read from top to bottom
- **THEN** they are Experience, Commissions, Domains, Enemies, Guide and Embattle

### Requirement: F1 opens the handbook on its Experience tab

The Adventurer Handbook SHALL open with F1 on its Experience tab, and its close button SHALL return the player to the world.

#### Scenario: F1 opens the handbook in the open world

- **GIVEN** the player is in the open world
- **WHEN** F1 is pressed
- **THEN** the Adventurer Handbook opens at its Experience tab

#### Scenario: The handbook shortcut opens a named dialog

- **GIVEN** the world shortcuts are visible
- **WHEN** the player opens the handbook from its shortcut
- **THEN** assistive technology can identify the dialog by the shortcut's localized name

#### Scenario: Close button returns to the world

- **GIVEN** the Adventurer Handbook is open
- **WHEN** its close button is pressed
- **THEN** the world is shown again

#### Scenario: No investigations yet leaves the page empty

- **GIVEN** the world has no investigations yet
- **WHEN** the Experience tab is open
- **THEN** its investigation list is empty

### Requirement: The Experience page shows the chapter and its commissions

The Experience page SHALL show the chapter's investigation panel and bar, its rewards and its commissions, with each reward tile coloured by its rarity.

#### Scenario: Layout of the Experience page

- **GIVEN** the Experience tab is open
- **WHEN** the page is read
- **THEN** the investigation panel is on the left
- **AND** the chapter's commissions are listed down the right

#### Scenario: Reward tile takes its rarity's colours

- **GIVEN** a commission offers a reward
- **WHEN** it is shown
- **THEN** its tile takes the colours of the reward's rarity
- **AND** the reward's count is shown on the strip across its foot

#### Scenario: Commission row shows its progress

- **GIVEN** a commission is listed on the Experience page
- **WHEN** the row is shown
- **THEN** it shows the commission's title, its progress, its rewards and its tick

## Open

- [ ] **F1 opens the handbook at its Experience tab in the open world** — no source yet: `handbook-open-close.mkv` is named in the design but is not in `{data-root}/genshin-parity/captures/`.
- [ ] **The close button returns the player to the world** — no source yet: no capture of the game's close is on disk.
- [ ] **The world's empty investigation list on the Experience tab** — no source yet: no capture of the game with no investigations is on disk, and the empty state is the repo's own.
