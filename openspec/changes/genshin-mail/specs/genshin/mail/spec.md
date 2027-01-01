## ADDED Requirements

### Requirement: The mail table gives each mail its sender, title, expiry and items

The mail table SHALL give each mail its sender, title, expiry and attached items, leaving out and counting any mail whose key the builder cannot name.

#### Scenario: A mail reads its sender, title and expiry

- **GIVEN** a mail table row with a sender, a title and an expiry
- **WHEN** the mail table is read
- **THEN** the mail carries its sender, title and expiry

#### Scenario: A mail with a reward reads its items

- **GIVEN** a mail table row whose attached reward is in the reward table
- **WHEN** the mail table is read
- **THEN** the mail carries the items the reward pays

#### Scenario: A mail with an unnamed key is skipped

- **GIVEN** a mail table row with a key the builder cannot name
- **WHEN** the mail table is read
- **THEN** the mail is left out and counted as skipped

### Requirement: The Mail screen lists the mails a player holds

The Mail screen SHALL list each mail the player holds with its sender and title, and opening a mail SHALL show its text and the items attached to it.

#### Scenario: The Mail screen lists the held mails

- **GIVEN** the player holds a mail
- **WHEN** the player opens the Mail screen
- **THEN** the mail is listed with its sender and title

#### Scenario: Opening a mail shows its text and attachments

- **GIVEN** the player holds a mail with an attached reward
- **WHEN** the player opens the mail
- **THEN** its text and the items it holds are shown

### Requirement: Claiming a mail gives its items once

A mail's attached items SHALL reach the bag and wallet once, when the player claims them, and a claimed mail SHALL NOT be claimed again. A mail's Companionship EXP SHALL be given to the deployed characters, as a commission claim gives it, and a claim made before the Friendship levels load SHALL be refused.

#### Scenario: Claiming a mail gives its items once

- **GIVEN** the player holds a mail with an unclaimed reward
- **WHEN** the player claims the mail
- **THEN** its items are added to the bag and wallet, and the mail is marked claimed

#### Scenario: A letter arrives before Friendship levels

- **GIVEN** a held letter has an unclaimed reward and Friendship levels are unavailable
- **WHEN** the player opens the letter
- **THEN** the letter is readable and both Claim and Claim All are disabled
- **AND** when the levels arrive both buttons become available without reopening the letter

#### Scenario: Claim All preserves unread letters without attachments

- **GIVEN** an unopened letter with no items and another delivery with a reward that fits
- **WHEN** the player chooses Claim All and then Delete Read
- **THEN** the reward is granted once and the unopened letter remains unread in the mailbox
- **AND** the letter causes no bag-full warning

#### Scenario: A claimed mail cannot be claimed again

- **GIVEN** the player has claimed a mail
- **WHEN** the player claims it again
- **THEN** no items are added

#### Scenario: A claimed mail's Companionship EXP goes to the deployed team

- **GIVEN** the player holds a mail carrying Companionship EXP and a deployed character who can gain it
- **WHEN** the player claims the mail
- **THEN** that character gains the EXP, and the bag and wallet take none of it

### Requirement: One birthday delivery per game year

The mailbox SHALL remember a birthday delivery for the game year even if the player deletes the letter. A delivery SHALL fit within the save's mail limit.

#### Scenario: Reload after deleting the claimed gift

- **GIVEN** the player claimed the birthday letter and deleted it from the Gift Mail Box
- **WHEN** the player returns later on the same birthday
- **THEN** no replacement letter arrives
- **AND** the next year's birthday remains eligible

#### Scenario: No room for another letter

- **GIVEN** the mailbox is at the save's storage limit after removing expired letters
- **WHEN** a birthday letter is due
- **THEN** the mailbox keeps every held letter and leaves this year's delivery outstanding
- **AND** the player can receive it by returning with room later that birthday

### Requirement: The mails a player holds survive a reload

The mails a player holds, with their claim and read state, SHALL be saved with the save and restored on load.

#### Scenario: A mail's claim is kept across a reload

- **GIVEN** the player has claimed a mail
- **WHEN** the save is reloaded
- **THEN** the mail is still marked claimed

#### Scenario: A save without its mails is refused

- **GIVEN** a save with no mail list
- **WHEN** the save is loaded
- **THEN** the save is refused

#### Scenario: A held mail whose row is gone is left off the list and kept in the save

- **GIVEN** the player holds a mail whose row is no longer in the mail table
- **WHEN** the mailbox loads
- **THEN** the other mails load, the mail is left off the Mail screen, and the save keeps it

### Requirement: Delete Read removes the read mail with nothing left to claim

The Mail screen SHALL offer Delete Read, which removes every read mail whose attachments are claimed or absent, and keeps every unread mail, every read mail still holding an unclaimed attachment, and every pinned mail.

#### Scenario: Delete Read removes a read mail whose attachment is claimed

- **GIVEN** the player holds a read mail whose attachment is claimed
- **WHEN** the player presses Delete Read
- **THEN** the mail is removed from the mailbox

#### Scenario: Delete Read keeps a read mail with an unclaimed attachment

- **GIVEN** the player holds a read mail with an attachment not yet claimed
- **WHEN** the player presses Delete Read
- **THEN** the mail is kept

#### Scenario: Delete Read keeps a pinned mail

- **GIVEN** the player holds a read pinned mail
- **WHEN** the player presses Delete Read
- **THEN** the mail is kept

#### Scenario: Delete Read asks the player to confirm first

- **GIVEN** the player holds a read mail that Delete Read would remove
- **WHEN** the player presses Delete Read
- **THEN** a confirm asks whether to delete all read mail and says that mail with unclaimed attachments is not deleted, and the mail stays until the player confirms

#### Scenario: Cancelling the confirm keeps the read mail

- **GIVEN** the player has pressed Delete Read and the confirm is open
- **WHEN** the player cancels it
- **THEN** the mail is kept

### Requirement: A pinned mail is listed first and kept from Delete Read, but still expires

The Mail screen SHALL let the player pin a held mail to the top of the list, and a pinned mail SHALL NOT be removed by Delete Read. The mailbox SHALL remove expired deliveries on the world clock and before paying any claim. A pinned mail SHALL still expire, since the wiki's Mail page says pinned mail "cannot be deleted quickly" and "can still expire" (https://genshin-impact.fandom.com/wiki/Mail).

#### Scenario: Pinned mail is listed first and the rest newest first

- **GIVEN** the player holds a mail that is not pinned
- **WHEN** the player pins it
- **THEN** the mail is listed above the unpinned mail, and its button offers to delete the pin

#### Scenario: Deleting a pin returns the mail to its place by delivery

- **GIVEN** the player has pinned a mail
- **WHEN** the player deletes its pin
- **THEN** the mail is listed by its delivery again

#### Scenario: A letter expires between clock ticks

- **GIVEN** two deliveries of the same letter with different deadlines
- **WHEN** the player presses Claim on the first or Claim All at the first deadline
- **THEN** the expired delivery disappears without granting its reward
- **AND** the later delivery remains eligible and Claim All grants it once

#### Scenario: The world clock reaches a pinned letter's deadline

- **GIVEN** the mailbox holds a pinned letter and a claimed gift
- **WHEN** both reach their deadline while the session is running
- **THEN** the pinned letter disappears and the Gift Mail Box keeps the gift

#### Scenario: A pinned mail is deleted past its expiry

- **GIVEN** the player has pinned a mail that is past its expiry
- **WHEN** the mailbox loads
- **THEN** the mail is deleted

### Requirement: The Gift Mail Box lists a claimed important mail

The Mail screen SHALL move an important mail whose rewards are claimed into the Gift Mail Box, which lists it under its own tab apart from the Mailbox. The important mail is the birthday mail, and the mail the game's mail table flags, which the wiki calls important mail. The wiki's Mail page (https://genshin-impact.fandom.com/wiki/Mail) says birthday wishes "will be automatically transferred into the Gift Mail Box after the player has collected the rewards".

#### Scenario: should list a claimed birthday mail under the gift mail box tab

- **GIVEN** the player holds a birthday mail
- **WHEN** the player claims its rewards
- **THEN** the mail is listed under the Gift Mail Box tab and no longer under the Mailbox tab

### Requirement: A Gift Mail Box mail does not expire

A mail in the Gift Mail Box SHALL NOT expire. The same page says mail in the box "will not be quick-deleted, and will not expire over time".

#### Scenario: A claimed mail the table flags is kept past its expiry

- **GIVEN** the player has a claimed mail that the mail table flags and that is past its expiry
- **WHEN** the mailbox loads
- **THEN** the mail is kept

#### Scenario: A claimed birthday mail is kept past its expiry

- **GIVEN** the player has a claimed birthday mail that is past its expiry
- **WHEN** the mailbox loads
- **THEN** the mail is kept

### Requirement: Delete Read keeps a Gift Mail Box mail

A mail in the Gift Mail Box SHALL NOT be removed by Delete Read.

#### Scenario: Delete Read keeps a claimed birthday mail

- **GIVEN** the player has a read birthday mail whose rewards are claimed
- **WHEN** the player presses Delete Read
- **THEN** the mail is kept

### Requirement: A mail shows the date it was received

The Mail screen SHALL show, on an opened mail, the date the mail was received, in the reader's locale.

#### Scenario: An opened mail shows the date it was received

- **GIVEN** the player holds a mail delivered at a given moment
- **WHEN** the player opens the mail
- **THEN** its date line shows that date in the reader's locale

### Requirement: A Gift Mail Box mail is deleted only once the player confirms it

Delete on a mail in the Gift Mail Box SHALL show the game's warning first, that a Gift Mail Box mail deleted cannot be recovered (the wiki's Mail page), and SHALL remove that mail only once the player confirms it. Delete on a mail outside the Gift Mail Box is not offered.

#### Scenario: Delete on a gift mail asks first

- **GIVEN** a claimed birthday mail under the Gift Mail Box tab
- **WHEN** the player presses Delete on it
- **THEN** the screen shows the warning titled "Delete Gift Mail" with its text, and the mail is still held

#### Scenario: Confirming the warning removes the gift mail

- **GIVEN** the warning is showing for a gift mail
- **WHEN** the player presses Delete on the warning
- **THEN** the mail is removed from the save

#### Scenario: Cancelling the warning keeps the gift mail

- **GIVEN** the warning is showing for a gift mail
- **WHEN** the player presses Cancel
- **THEN** the warning closes and the mail stays in the Gift Mail Box
