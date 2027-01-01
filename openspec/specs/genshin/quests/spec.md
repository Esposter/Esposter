## Purpose

Genshin's quests as built (the five kinds are `packages/genshin-world/src/models/quest/QuestObjectiveKind.ts`; the start, advance and finish are `startQuests.ts` and `advanceQuest.ts` under `packages/genshin-world/src/services/quest/`, driven by `packages/genshin-world/src/store/progression/quests.ts`, and the progress is saved by the store's `toSave`). A quest is one of the game's five kinds, a run of steps each with its objectives (go to, talk to, defeat, collect, act on), and the talks it runs, all by the game's own ids. The Archon quests start from the prologue's first, a quest a talk offers from that talk, and a quest with parent quests once they are all finished; a talk ended, an item collected, an enemy defeated and a thing acted on advance the quests in progress, and a finished step or quest reaches the achievements, and a finished main quest the Travel Log. J opens the quest screen, laid out off the English client's still, which lists the quests in progress under the game's four lists, a series' quests under its row and each with how far it stands, and navigates to one, and a beam rises over the navigated objective. A reader writes the quests the world carries from the community's data dump.

## Requirements

### Requirement: Collection objectives count successful pickups

The world SHALL report items taken from gathering points, material sources and loose drops to collection objectives only when the bag or wallet accepts them.

#### Scenario: A picked material source advances a matching objective once

- **GIVEN** the player has a collection objective for a material
- **WHEN** the player picks up a source of that material and repeats the same pickup
- **THEN** the item enters the bag once and the objective advances once

#### Scenario: A stack only partly fits

- **GIVEN** the bag has room for two of the three items in a stack
- **WHEN** the player collects the stack
- **THEN** the current objective gains two items up to its limit
- **AND** the remaining item stays on the ground and counts only when collected

### Requirement: A quest is one of five kinds, a run of steps with objectives

A quest SHALL be one of the game's five kinds, holding ordered steps, each with the objectives it asks of the Traveler: go to, talk to, defeat, collect or interact.

#### Scenario: Quest's steps read

- **GIVEN** a quest in the world
- **WHEN** its steps are read
- **THEN** each step lists its objectives in the order the game gives them
- **AND** each objective is one of go to, talk to, defeat, collect or interact

### Requirement: The Archon quests run in order from the prologue's first

The Archon quests SHALL run in order from the prologue's first.

#### Scenario: Archon quests started

- **GIVEN** a new player's progress
- **WHEN** the quests start
- **THEN** the first unfinished Archon quest in order is started from its first step

### Requirement: A talk-offered quest starts from its talk

Every quest a talk offers SHALL start at its first shown step once the talk offering it has ended.

#### Scenario: Offering talk ends

- **GIVEN** a talk that offers a quest ends, and the quest is not in a series or is the first of its series
- **WHEN** the talk ends
- **THEN** the quest starts at its first shown step

#### Scenario: Offering talk repeated

- **GIVEN** a quest has already been started by its offering talk
- **WHEN** the same talk ends again
- **THEN** the quest is not started a second time

### Requirement: A talk-offered quest in a series waits for the quest before it

A quest a talk offers in a series SHALL start only once the quest before it is finished.

#### Scenario: Offering talk ends before the quest before it is finished

- **GIVEN** a talk that offers a quest in a series ends, and the quest before it in the series is not yet finished
- **WHEN** the talk ends
- **THEN** the quest is not started
- **AND** an offering talk that ends once the quest before it is finished starts it

### Requirement: A quest with parent quests starts once they are all finished

A quest with parent quests SHALL start at its first shown step once every one of them is finished, whether or not a talk offers it, and its series' order does not hold it back.

#### Scenario: Last parent finished

- **GIVEN** a quest whose parent quests are all finished but one
- **WHEN** a quest event finishes that one
- **THEN** the quest starts at its first shown step

#### Scenario: Parent the world does not carry

- **GIVEN** a quest with a parent quest the world does not carry
- **WHEN** the quests start
- **THEN** the quest stays unstarted

### Requirement: The Traveler's doings advance the quests in progress

A quest in progress SHALL advance when the Traveler's doing meets an objective of its current step: a talk ended, an item collected, an enemy defeated or a thing acted on.

#### Scenario: An interaction arrives before quest definitions

- **GIVEN** a saved quest is waiting for an interaction
- **WHEN** that interaction happens while quest definitions are loading
- **THEN** the store applies it once after loading the definitions and restoring progress
- **AND** it never carries the interaction into a later session

#### Scenario: A journal visit recovers a failed read

- **GIVEN** a quest needs three visits and the first happens while definitions are loading
- **WHEN** that read fails and the player visits again before reopening the journal
- **THEN** the successful retry counts both visits once in the current session
- **AND** it reuses any text that already loaded

#### Scenario: The journal text is unavailable

- **GIVEN** the quest definitions loaded but their text failed to load
- **WHEN** the player advances an objective and opens the journal
- **THEN** the journal retries only the text and keeps the progress
- **AND** the player can go back while waiting

#### Scenario: A completion listener triggers another event

- **GIVEN** an action finishes a quest
- **WHEN** a completion listener immediately triggers another matching action
- **THEN** the listener sees the first completion in the store and the quest pays once

#### Scenario: Objective met and counted

- **GIVEN** a step with an objective that asks for a count of enemies
- **WHEN** one of those enemies is defeated
- **THEN** the objective's count goes up by one, held at its own count

#### Scenario: Every objective of a step met

- **GIVEN** every objective of a step is met
- **WHEN** the last objective is met
- **THEN** the quest moves on to its next step with nothing met

#### Scenario: Event no objective names

- **GIVEN** a quest in progress
- **WHEN** a doing names none of its objectives
- **THEN** the quest stays where it was

### Requirement: A quest is finished when its last step finishes

A quest that its last step finishes SHALL be finished.

#### Scenario: Last step finished

- **GIVEN** a quest whose last step is met
- **WHEN** the step is finished
- **THEN** the quest is finished

### Requirement: A finished main quest opens its Travel Log entry

A finished main quest SHALL open its Travel Log entry.

#### Scenario: Main quest finished

- **GIVEN** a finished main quest
- **WHEN** it is finished
- **THEN** its Travel Log entry opens

### Requirement: J opens the quest screen with the game's lists and progress

J SHALL open the quest screen, which lists the quests in progress and the game's four lists, each quest with how far it stands.

#### Scenario: Quest screen opened

- **GIVEN** the world is in play with no screen over it
- **WHEN** the player presses J
- **THEN** the quest screen opens with the quests in progress under its first tab
- **AND** each quest shows how far its objective stands

### Requirement: Q and E step between the quest screen's tabs

Q and E SHALL step between its tabs.

#### Scenario: Stepping between tabs

- **GIVEN** the quest screen is open
- **WHEN** the player presses Q or E
- **THEN** the screen steps to the previous or next tab

#### Scenario: Navigation follows the visible quest list

- **GIVEN** the selected quest is hidden by a tab change
- **WHEN** the new list has quests
- **THEN** its first row supplies the selection, detail and navigation target
- **AND** an empty list has no target and ignores the navigation key

### Requirement: The navigate button sets the navigated quest with F

The quest screen's navigate button SHALL navigate to the selected quest when F is pressed. Holding F SHALL NOT trigger another toggle until the key is released and pressed again.

#### Scenario: Navigating to the selected quest

- **GIVEN** a quest is selected on the quest screen and no quest is navigated to
- **WHEN** the player presses F
- **THEN** the selected quest becomes the one navigated to

### Requirement: The navigate button cancels the navigation with F

The quest screen's navigate button SHALL cancel the navigation of the quest already navigated to when F is pressed.

#### Scenario: Cancelling navigation

- **GIVEN** a quest is already navigated to
- **WHEN** the player presses F on that quest
- **THEN** the navigation is cancelled

### Requirement: Navigation ends with the selected quest

Completing a navigated quest SHALL clear the navigation selection.

#### Scenario: Finishing a navigated quest

- **GIVEN** two quests are in progress and the player is navigating to one of them
- **WHEN** that quest finishes
- **THEN** navigation ends and the tracker shows the remaining quest without selecting its destination

### Requirement: A navigated objective is marked by a beam from 50 metres off

A navigated objective SHALL have a beam rising over its target, shown once the camera is 50 metres or more away from it.

#### Scenario: Completing one of several objectives on a step

- **GIVEN** the player is navigating to a step with several objectives
- **WHEN** the first objective reaches its required count
- **THEN** navigation points to the first unfinished objective on that step

#### Scenario: Camera 50 metres away

- **GIVEN** a quest navigated to with its target placed
- **WHEN** the camera is 50 metres or more away from the target
- **THEN** the beam rises over the target

#### Scenario: Target no region in reach places

- **GIVEN** a quest whose target no region in reach places
- **WHEN** its distance is shown
- **THEN** no distance is shown for it

### Requirement: A quest's words come from the game's own text by its text id

A quest's titles and words SHALL come from the game's own text, referenced by its text id.

#### Scenario: Quest title shown

- **GIVEN** a quest with a title text id
- **WHEN** the quest is listed
- **THEN** the title is the game's own text for that id in the player's language

### Requirement: The world carries only the quests its inventory lists

The world SHALL carry only the quests its inventory lists, read by their ids from the game's data: the prologue's first two, The Seventh Samurai and the other world quests and series the talks offer, the keeper's Reputation requests, and New Horizons of Adventure, whose finish pays the Mondstadt Shrine of Depths Key.

#### Scenario: Carried quests read

- **GIVEN** the world's quest inventory
- **WHEN** the quests are read
- **THEN** only the quests in the inventory are read from the game's data

### Requirement: A go-to step does not move until its place is placed

A go-to step SHALL stay where it is until the region data places its trigger.

#### Scenario: Arriving before the region loads

- **GIVEN** the player has arrived inside a destination whose region is still loading
- **WHEN** the region places the trigger around the player
- **THEN** the visit counts once without further movement
- **AND** loading a neighbouring region does not repeat the visit

#### Scenario: A destination at the world origin

- **GIVEN** the trigger loads before the first player position
- **WHEN** the first player position arrives
- **THEN** only that position can start a visit, even if it matches the initial camera coordinates

#### Scenario: Prologue's first step

- **GIVEN** the prologue starts at Wanderer's Trail's first step, which asks to reach a place
- **WHEN** the player is in the world
- **THEN** the step stays where it is until its place is placed

### Requirement: The Seventh Samurai is offered from the start

The Seventh Samurai SHALL be offered from the start by Xavier, and its filming step SHALL be left out so the quest goes from its first talk to its next.

#### Scenario: Xavier's offer

- **GIVEN** the player is in the world
- **WHEN** Xavier's talk offers the quest
- **THEN** the quest is offered from the start
- **AND** its filming step is left out

### Requirement: Quest progress is kept in the save

Quest progress SHALL be kept in the save so that a reload resumes the quests in progress.

#### Scenario: Reload with quests in progress

- **GIVEN** quests are in progress
- **WHEN** the game is reloaded
- **THEN** each quest resumes at the step it was on

## Open

The source for Xavier's offer of The Seventh Samurai from the start is open with that quest's unlock in [the design's Open list](design.md#open).
