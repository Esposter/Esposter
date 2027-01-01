## Purpose

The Genshin world's save as one object per signed-in player, written under a session lease so one game runs per account, with the save's slices owned beside their models and the systems outside it named, the blob-state path that carries its ETag as If-Match and answers a lost write as a conflict, a blob that no longer parses that is never overwritten, a start that fails blocking the page until it takes, a retried start answering the start it already took, the save a page has not had acknowledged kept in a journal the next start adopts, saves sent one at a time by value on the autosave interval and at each grant, the server's clock offset kept by the client, a guest's save merged on sign-in, a replaced session told at once and refused on its next write, and the write budget the cadence sets.

## Requirements

### Requirement: One game runs per account under a session lease

A signed-in player's save SHALL be held as one record under the session that most recently started the game, so that starting the game in a new session replaces the one before it.

#### Scenario: The player changes with the page open

- **WHEN** the player signs in, signs out or switches accounts
- **THEN** the page starts a fresh world and save scope for the new player
- **AND** any unsent account progress stays in the outgoing player's journal without starting an upload under the new identity
- **AND** refreshing the session for the same player keeps the current world and lease

#### Scenario: Starting the game in a second tab takes the lease

- **GIVEN** the game is open in one tab for a signed-in player
- **WHEN** the game is started in a second tab
- **THEN** the second tab takes the lease and resumes the saved game
- **AND** the first tab is replaced

#### Scenario: A replaced session's next save is refused

- **GIVEN** a tab's session has been replaced by another start
- **WHEN** that tab saves its game
- **THEN** the save is refused as a replacement

### Requirement: The save holds what the player did and nothing derived

The save SHALL hold the player's characters with their copies, wallet, bag, carried quest progress, unlocked landmarks, opened chests, achievement progress, learned recipes, wish counters, Adventure EXP, Reputation, the bounty taken, the week's bounty claims and the week's request claims, Companionship EXP, World Level setting and chosen name, and SHALL hold nothing that is derived on load.

#### Scenario: Items bought before a reload are still in the bag

- **GIVEN** the player has bought an item and the save has been acknowledged
- **WHEN** the page is reloaded
- **THEN** the item is still in the bag

#### Scenario: Wish counters survive a reload

- **GIVEN** the player has made wishes and the save has been acknowledged
- **WHEN** the page is reloaded
- **THEN** the wish counters are as they were

#### Scenario: A derived value is read from its source on load

- **GIVEN** a character's Friendship Level is shown
- **WHEN** the save is loaded
- **THEN** the level is read from the character's Companionship EXP rather than from a saved level

### Requirement: A write from a replaced session is refused and never merged

A write from a session that is no longer current SHALL be refused as a replacement, and its changes SHALL NOT be merged into the save.

#### Scenario: A stale session's changes are dropped

- **GIVEN** another session has taken the lease since this tab last saved
- **WHEN** this tab sends a save
- **THEN** the save is refused as a replacement
- **AND** none of the stale session's changes reach the stored save

### Requirement: A stored save that does not parse is never overwritten

A stored save that does not parse SHALL be left as it is, and the start or save that found it SHALL answer with a logged error.

#### Scenario: An unreadable save is left in place

- **GIVEN** the stored save does not parse
- **WHEN** a start or a save reads it
- **THEN** the call answers with a logged error
- **AND** the stored save is left unchanged

#### Scenario: A player with no stored save starts a new one

- **GIVEN** no stored save exists for the account
- **WHEN** the game is started
- **THEN** a new player's save is written

### Requirement: A start that fails holds the page until it takes

A signed-in player whose start fails SHALL see the loading screen held, with the start retried after a growing wait, and SHALL NOT play the browser's copy of the game in its place.

#### Scenario: A failed start holds the loading screen and retries

- **GIVEN** a signed-in player's start fails
- **WHEN** the failure is shown
- **THEN** the loading screen holds
- **AND** the start is retried after a wait that grows toward a cap

#### Scenario: Retry ends the wait early

- **GIVEN** the start is waiting before its next attempt
- **WHEN** the player presses Retry
- **THEN** the next attempt begins at once

#### Scenario: Leaving while a start is pending

- **GIVEN** a start request is still in flight
- **WHEN** the page closes and the request fails
- **THEN** the closed page SHALL schedule no further retry

### Requirement: A retried start is answered by the start it already took

A start retried under the same session SHALL be answered by the start that its first write took, rather than replacing the player's own session.

#### Scenario: A lost response does not replace the player's own session

- **GIVEN** a start's write landed but its response was lost
- **WHEN** the same page retries the start
- **THEN** the retry is answered with the start that already took
- **AND** the player's own session is not replaced

#### Scenario: A guest's save is not uploaded again over the account

- **GIVEN** a start created the account on its first attempt
- **WHEN** the start is retried
- **THEN** the guest's save is not uploaded again

### Requirement: An unacknowledged save is journaled and adopted by the same session's next start

The browser SHALL keep the newest valid unacknowledged save under the account. The next start SHALL adopt it only when it replaced the session that wrote it.

#### Scenario: A hidden page keeps its unsent save

- **GIVEN** a save has not been acknowledged
- **WHEN** the page is hidden or left
- **THEN** the save is kept in the browser under the account

#### Scenario: Leaving while a previous save is in flight

- **GIVEN** the player made another change while the first save was in flight
- **WHEN** the page unmounts
- **THEN** the journal SHALL contain the newest valid change before the first save answers
- **AND** this includes undoing the change back to the last acknowledged save
- **AND** the journal SHALL clear when the server acknowledges the newest change

#### Scenario: A later change fails validation while an upload is pending

- **GIVEN** the browser holds a valid save that the server has yet to acknowledge
- **WHEN** the player leaves with an invalid change and the pending upload fails
- **THEN** both page teardown and the failed upload leave the valid recovery copy intact
- **AND** the client never sends the invalid change

#### Scenario: An unchanged guest import is retried after an upload fails

- **GIVEN** the page journaled the guest import and the account upload failed
- **WHEN** the page retries the same save
- **THEN** the page reuses the recovery copy without writing it again
- **AND** acknowledgement retires the journal and the original guest copy if it is unchanged

#### Scenario: Another session writes a journal before an acknowledgement

- **GIVEN** a new session wrote its pending save in this browser
- **WHEN** an older session receives an acknowledgement
- **THEN** the older session SHALL leave the new journal intact, whichever page opened first

#### Scenario: A replaced session writes a journal after the lease moved

- **GIVEN** a replaced session wrote its pending save in this browser after the current session started
- **WHEN** the current session has an unacknowledged save
- **THEN** the current session's save SHALL be journaled beside that journal

#### Scenario: The next start adopts a journal of the session it replaced

- **GIVEN** a journal holds an unacknowledged save
- **WHEN** a start replaces the session that wrote the journal
- **THEN** the journaled save is adopted

#### Scenario: The browser has no room for a second copy

- **GIVEN** the page adopted a journal and the browser refused to store the new session's copy
- **WHEN** the page sends that save to the account
- **THEN** the adopted journal remains while the save is pending
- **AND** the page clears it once the account acknowledges the save

#### Scenario: The browser blocks a journal read

- **GIVEN** the previous session left a journal
- **WHEN** the browser refuses to read that key during the next start
- **THEN** the page loads the account save
- **AND** that start leaves the unread key alone

#### Scenario: A journal of another session is discarded

- **GIVEN** the browser held a journal of a session the start did not replace when the start was sent
- **WHEN** the start is answered
- **THEN** the journal is discarded

#### Scenario: A journal written while a start is in flight is kept

- **GIVEN** a session the start did not replace wrote a journal after the start was sent
- **WHEN** the start is answered
- **THEN** the journal is kept

### Requirement: Saves are sent by value, one at a time, on the autosave interval and at each grant

Saves SHALL be sent one at a time, each carrying the whole game state, on the autosave interval, after each grant and when the page is left.

#### Scenario: Several changes belong to one grant

- **WHEN** the wallet, inventory and a wish counter change in the same tick
- **THEN** the page receives one grant with all three changes already in its latest save

#### Scenario: A save requested during another save runs once after it

- **GIVEN** a save is in flight
- **WHEN** further changes are made
- **THEN** one further save follows the one in flight
- **AND** it carries the newest state

#### Scenario: Idle play sends no save

- **GIVEN** nothing in the game has changed since the last stored save
- **WHEN** the autosave interval passes
- **THEN** no save is sent

#### Scenario: A save the schema refuses is not sent

- **GIVEN** the game state fails the save schema
- **WHEN** a save is requested
- **THEN** the save is not sent
- **AND** the failure is logged and shown to the player

### Requirement: A guest's save merges into the account's by fixed rules

A guest's save SHALL merge into a signed-in account's save by fixed rules when the result passes validation. Landmarks and achievements SHALL only grow. A new account SHALL take the guest's save whole.

#### Scenario: An existing account keeps the orders it paid for

- **GIVEN** a guest and an existing account each have forge orders and learned recipes
- **WHEN** the guest save merges into the account
- **THEN** the account keeps its own orders and daily charge
- **AND** the learned recipes include both sets

#### Scenario: Two valid saves exceed a limit when combined

- **GIVEN** the account and guest saves each fit the storage limits
- **WHEN** merging them would exceed a limit
- **THEN** the page warns the player and opens the account save, including any recovered progress
- **AND** saving account progress leaves the guest copy in the browser

#### Scenario: Sign-in preserves the birthday and its delivery year together

- **GIVEN** the account and guest have chosen different birthdays
- **WHEN** their saves merge
- **THEN** the account keeps its birthday and any recorded birthday mail year
- **AND** an account without a birthday takes both values from the guest

#### Scenario: A new account takes the guest's save whole

- **GIVEN** a guest signs in to an account with no save
- **WHEN** the sign-in completes
- **THEN** the account's save is the guest's save

#### Scenario: The guest save changes during sign-in

- **GIVEN** the account start is waiting for a response
- **WHEN** a guest saves again before the response arrives
- **THEN** the page imports the guest copy present when the start answers

#### Scenario: A guest edits during the upload

- **GIVEN** the account is receiving a guest save
- **WHEN** the browser holds a different guest copy at acknowledgement
- **THEN** the page keeps that different copy

#### Scenario: A guest upload needs a retry

- **GIVEN** the first upload failed
- **WHEN** a later save succeeds
- **THEN** the page clears the original guest copy if it is still present

#### Scenario: Landmarks and achievements keep the larger progress

- **GIVEN** a guest and the account each hold unlocked landmarks and achievement progress
- **WHEN** the guest signs in
- **THEN** the unlocked landmarks are the union of both
- **AND** each achievement keeps the larger count and the earlier finish

#### Scenario: The account's bag and wallet are kept

- **GIVEN** a guest and an account each hold a bag and a wallet
- **WHEN** the guest signs in
- **THEN** the account's bag and wallet are kept, except that the wallet's primogem refill count from the same game day takes the larger of the two copies

#### Scenario: A statue region's claimed level is the account's

- **GIVEN** the guest has claimed a level of a statue region that the account has not claimed, its rewards paid into the guest's bag
- **WHEN** the guest signs in
- **THEN** the merge keeps the account's statue record as it was, so the level is not claimed on the account by the merge (`packages/genshin-world/src/services/save/mergeGenshinSave.ts`)
- **AND** the account claims that level only when the player claims it there, and is paid for it once from its own bag (`packages/genshin-world/src/store/world/statues.ts`)
- **AND** the rewards the guest's copy paid are lost with the guest's bag

#### Scenario: A rank reward claimed only in the guest's copy is claimed again on the account

- **GIVEN** the guest has claimed a rank's Katheryne reward, paid into the guest's bag, and the account has not claimed it
- **WHEN** the guest signs in
- **THEN** the account claims that rank's reward again, and is paid for it once from its own bag and wallet

#### Scenario: A mail is kept once per delivery, read on either copy stays so, and a claim only the guest made is not kept

- **GIVEN** a guest and the account each hold a mail with the same id and delivery, the account having read it and the guest having claimed it
- **WHEN** the guest signs in
- **THEN** the account holds that mail once, read and unclaimed
- **AND** a mail only the guest holds is kept, unclaimed
- **AND** a mail the guest holds on a later delivery than the account's copy of the same mail is kept beside that copy

### Requirement: A replaced player is told at once when subscribed and otherwise at the next refused save

A player whose session is replaced SHALL be told at once while the page is subscribed, and otherwise at the next save refused for that reason.

#### Scenario: A subscribed page is told at once

- **GIVEN** a page is subscribed to session replacement for the player
- **WHEN** another start replaces the session
- **THEN** the page is told at once that its session was replaced

#### Scenario: A page not subscribed is told at its next refused save

- **GIVEN** a page is not subscribed to session replacement
- **WHEN** its next save is refused as a replacement
- **THEN** the page stops saving
- **AND** it offers the player the chance to take the game back

#### Scenario: Taking the game back preserves the last session's journal

- **GIVEN** the session holding the lease has an unacknowledged save in this browser
- **WHEN** the replaced player takes the game back
- **THEN** the page reloads and its start replaces the holder directly
- **AND** the page adopts the holder's journal

### Requirement: A save has room for every regional camp

One save SHALL hold a clear for every distinct regional camp and a respawn time for every eligible member.

#### Scenario: Clearing the last camp

- **GIVEN** the player has cleared every regional camp except one
- **WHEN** the player clears the remaining camp and saves
- **THEN** the save accepts all camp IDs and retains their positions

### Requirement: A save over its bounds is refused

A save whose bag, achievements, identifiers or serialized size pass their bounds SHALL be refused rather than stored.

#### Scenario: A save past the serialized size bound is refused

- **GIVEN** a save would exceed the largest size a save may take
- **WHEN** the save is sent
- **THEN** the save is refused
- **AND** the stored save is unchanged

#### Scenario: A save at every bound is accepted

- **GIVEN** every collection in a save is at its own bound
- **WHEN** the save is sent
- **THEN** the save is accepted

### Requirement: The save keeps the characters the player holds

The save SHALL keep each character the player holds with its level, ascension, constellations, talent levels, weapon, artifacts and copy count.

#### Scenario: A held character survives a reload

- **GIVEN** a player whose wish granted a character at level five with two copies
- **WHEN** the world is reloaded
- **THEN** the character is held again at level five with two copies
- **AND** its weapon and artifacts are the ones it had

#### Scenario: A new player starts with the Traveler alone

- **GIVEN** a save that holds no characters
- **WHEN** the world opens
- **THEN** the player's party holds the Traveler alone

#### Scenario: A save past the character limit is refused

- **GIVEN** a save that holds more characters than the save allows
- **WHEN** the save is read
- **THEN** the read fails and no character is loaded

### Requirement: Companionship EXP is kept once, on the character it was earned by

The save SHALL keep each character's Companionship EXP under that character's id, and SHALL keep the saved Companionship EXP of a character the roster does not hold.

#### Scenario: Companionship EXP is restored on the character it was earned by

- **GIVEN** a save that holds a character and Companionship EXP for that character
- **WHEN** the world is loaded
- **THEN** the character shows that Companionship EXP

#### Scenario: A character missing from the roster keeps its saved Companionship EXP

- **GIVEN** a save that holds Companionship EXP for a character the roster does not hold
- **WHEN** the world is saved
- **THEN** the save still holds that Companionship EXP

### Requirement: A merge keeps one copy of a character both saves hold

The merge SHALL keep a character both saves hold as the copy further on by level and then constellations, with its copy count the larger of the two, and SHALL keep a character only one save holds.

#### Scenario: The copy further on is kept when both saves hold a character

- **GIVEN** a guest save holding a character at level ten and an account save holding it at level seven
- **WHEN** the two saves are merged
- **THEN** the merged save holds the guest's copy of the character at level ten
- **AND** its copy count is the larger of the two copy counts

#### Scenario: Equal levels are settled by constellations

- **GIVEN** a guest save and an account save each holding a character at level ten, the guest's with two constellations and the account's with four
- **WHEN** the two saves are merged
- **THEN** the merged save holds the account's copy of the character

#### Scenario: A character only the guest holds is kept

- **GIVEN** a guest save holding a character the account save does not hold
- **WHEN** the two saves are merged
- **THEN** the merged save holds that character

### Requirement: An account keeps its own expeditions

The save SHALL preserve active and unclaimed expeditions. A save without the list SHALL load with no trips. A guest import into an existing account SHALL keep the account's list, even when it is empty.

#### Scenario: A guest copy cannot restore a claimed trip

- **GIVEN** a guest copy still holds an expedition that the account has claimed
- **WHEN** the saves merge
- **THEN** the expedition stays off the account's list

### Requirement: The save holds each defeated enemy's respawn time in a camp with no boss

The save SHALL hold the instant each defeated enemy in a camp with no boss comes back, by its spawn key, as an ISO string on the server's clock, and SHALL NOT hold one for an enemy in a camp with a boss. A merge SHALL keep the account's instant for each enemy.

#### Scenario: A defeat in a camp with no boss is saved with its respawn time

- **GIVEN** a common enemy defeated
- **WHEN** the save is written
- **THEN** it holds the enemy's spawn key with the instant twelve hours after its defeat

#### Scenario: A defeat in a camp with a boss is not saved

- **GIVEN** a camp with a boss and a member defeated
- **WHEN** the save is written
- **THEN** it holds no instant for the member

#### Scenario: The account's respawn time is kept when two saves merge

- **GIVEN** a guest save and an account save each holding a respawn time for the same enemy, the guest's the later
- **WHEN** the two saves are merged
- **THEN** the merged save holds the account's respawn time for the enemy

### Requirement: The save holds each mined outcrop until its respawn

The save SHALL hold each mined outcrop by its place's id with the instant it was mined, as an ISO string on the server's clock, and SHALL leave the field absent while none is mined. A merge SHALL keep the later of the two copies' instants for each outcrop.

#### Scenario: A reload keeps a mined outcrop gone until its respawn

- **GIVEN** an outcrop mined on the server's clock
- **WHEN** the page is reloaded before the outcrop's respawn
- **THEN** the outcrop is still gone, and it stands again from its respawn
