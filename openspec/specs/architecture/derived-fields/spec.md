# architecture/derived-fields Specification

## Purpose

Defines how each server-derived value is declared, kept right by the database and the server, predicted by the client and read back from the server: the declaration a column carries, the triggers, counter helpers and reconcile that maintain it, the write answers and guarded batched read that deliver it, and the client store and predictor that show it.

## Requirements

### Requirement: Every server-derived column declares its kind beside its definition

A column whose value the server derives SHALL carry one declaration on its own line, naming its kind and, where its kind takes them, its inputs and its prediction, so that no derived value is defined in any other place.

#### Scenario: A column declared derived reports its kind and inputs

- **GIVEN** a table with a column declared as a derived aggregate
- **WHEN** the table is built
- **THEN** the table reports the column's kind, its inputs and its prediction

#### Scenario: A counter or an assigned value declares only its kind

- **GIVEN** a table with a column declared as a counter or an assigned value
- **WHEN** the table is built
- **THEN** the table reports the column with no inputs, and its declaration states no prediction

#### Scenario: A declaration naming a missing input fails the schema build

- **GIVEN** a declaration whose input column is not a column of its own table, or, for an aggregate, not a column of the contributing table its relation names
- **WHEN** the schema is built, or the derived set is generated
- **THEN** the build fails and names the missing input

### Requirement: The derived set is generated from the declarations and never kept by hand

The list of derived columns SHALL be written by the generator from the declarations, so that a new declaration appears in the set on regeneration and no other file names the set.

#### Scenario: A new declaration appears in the generated set on regeneration

- **GIVEN** a new derived column declared on a table
- **WHEN** the generator runs
- **THEN** the generated set holds the column with its table, kind and inputs

#### Scenario: A generated set that differs from the declarations fails the check

- **GIVEN** a generated set edited by hand so that it differs from the declarations
- **WHEN** the generation check runs
- **THEN** the check fails and names the difference

### Requirement: A derived value is readonly in every row type and absent from every draft

Row types SHALL mark each derived key readonly, and draft and patch types SHALL omit each derived key, so that a client write to a derived value is a type error.

#### Scenario: A client write to a derived key is a type error

- **GIVEN** client code that assigns a derived key of a row
- **WHEN** the code is type-checked
- **THEN** the check reports the assignment as an error

#### Scenario: A draft of a new row omits its derived keys

- **GIVEN** a draft typed for a new row of a table with derived keys
- **WHEN** the draft is checked against its type
- **THEN** a derived key set on the draft is an error

### Requirement: The overlay refuses a patch to a derived key at runtime

A patch written through the overlay SHALL be refused when it names a derived key, so that a caller which reaches the overlay without the types still cannot move the value.

#### Scenario: A patch naming a derived key is refused

- **GIVEN** an overlay patch for a row that gives one of the row's derived keys a value other than the held one
- **WHEN** the patch is applied
- **THEN** the patch is refused and no value of the row changes

### Requirement: A change to a contributing row moves each of its targets by the same difference, in the same transaction

When a row that contributes to an aggregate is inserted, updated or removed, the database SHALL move each target the row names by the difference the row makes, within the same statement that changed the row.

#### Scenario: A revived vote moves the count of its post by its value

- **GIVEN** a post whose count no longer includes a removed vote's value
- **WHEN** the vote is revived with a value
- **THEN** the post's count rises by that value

#### Scenario: A removed comment lowers every post above it by the comments it removed

- **GIVEN** a comment with replies, under a post with a count that includes them
- **WHEN** the comment is removed with its replies
- **THEN** each post above the comment lowers its count by the number of comments removed

#### Scenario: A refused vote moves no count

- **GIVEN** a vote the server refuses because a live vote already stands
- **WHEN** the vote is written
- **THEN** the post's count is unchanged

#### Scenario: A change to the key column of a relation is refused

- **GIVEN** a contributing row whose target column is named by its relation
- **WHEN** an update changes that column
- **THEN** the update fails and no target moves

### Requirement: A moved count raises its row's version and leaves its update time

A target whose value a trigger moves SHALL have its version raised by one and its update time left as it was, so that a read ordered by version sees the move and an edit is never recorded for a count.

#### Scenario: A moved count raises the version of its post

- **GIVEN** a post at a version
- **WHEN** a vote on the post moves its count
- **THEN** the post's version is one higher than before

#### Scenario: A moved count leaves the update time of its post unchanged

- **GIVEN** a post with an update time
- **WHEN** a vote on the post moves its count
- **THEN** the post's update time is the same as before

### Requirement: A function-kind value is written in the same batch as its inputs

A value computed from other columns of its own row SHALL be written in the same batch as the inputs it is computed from, so that no read sees a value its inputs do not produce.

#### Scenario: A ranking follows its vote in the same write

- **GIVEN** a post with a ranking
- **WHEN** a vote on the post moves its count
- **THEN** the post's ranking is the ranking of its new count in the same write

#### Scenario: The stored ranking equals the ranking definition on the sampled grid

- **GIVEN** a grid of counts and creation times
- **WHEN** each point is stored and read back
- **THEN** each stored ranking equals the ranking definition within the parity tolerance

### Requirement: A write answers with the derived values of the rows it changed

A write that changes a derived value SHALL answer with the version and values of every derived row its batch changed, read after the batch's last change, and a refused write SHALL answer with its error and no values.

#### Scenario: A vote answers with the counts of its post at the version the vote moved them to

- **GIVEN** a post whose count a vote moves
- **WHEN** the vote is written
- **THEN** the answer holds the post's counts and the version the vote left the post at

#### Scenario: A refused vote answers with its error and no derived values

- **GIVEN** a vote the server refuses
- **WHEN** the vote is written
- **THEN** the answer is the refusal and holds no derived values

### Requirement: A batched read answers each live row it names with its version and values, chunked at the cap

The read SHALL answer each key it is given that names a live row of a table it accepts with the row's version and derived values, in chunks no larger than the cap, so that a larger set of keys is read in several requests and no key is answered twice. A table outside the accepted list SHALL be refused by the read's input, so the read answers no other table.

#### Scenario: A read of more keys than the cap is answered in chunks

- **GIVEN** a read naming more keys than the cap allows in one request
- **WHEN** the read is made
- **THEN** the keys are answered across several requests, each holding no more than the cap

#### Scenario: A key that matches no row is answered with nothing

- **GIVEN** a key naming no row of the table
- **WHEN** the read is made
- **THEN** the answer holds no entry for that key

#### Scenario: A removed post's counts are not answered

- **GIVEN** a post that has been removed
- **WHEN** its key is read
- **THEN** the answer holds no entry for that post, as the public read of the post answers none

### Requirement: Every declared aggregate equals its recomputation after any sequence of writes

After any sequence of writes made through the routers, each declared aggregate SHALL equal the value recomputed from its live contributing rows.

#### Scenario: A random sequence of votes and comments leaves every aggregate at its recomputation

- **GIVEN** a generated sequence of votes, comment creations, comment removals and vote changes
- **WHEN** the sequence has run through the routers
- **THEN** every declared aggregate equals its recomputation from the live rows

#### Scenario: An account erase leaves every aggregate at its recomputation

- **GIVEN** an account that holds votes on posts and posts of its own
- **WHEN** the account is erased
- **THEN** each post the account voted on lowers its count by the vote removed, and every ranking equals its recomputation from the live rows

### Requirement: A migration recomputes every aggregate once from its inputs

The migration that adds the triggers SHALL recompute each declared aggregate once from its inputs, so that a value a past write left wrong is corrected, and a correct value is left unchanged.

#### Scenario: A drifted count is corrected by the recompute

- **GIVEN** a post whose stored count differs from its live contributing rows
- **WHEN** the migration runs
- **THEN** the post's count equals its live contributing rows

#### Scenario: A correct count is left unchanged by the recompute

- **GIVEN** a post whose stored count equals its live contributing rows
- **WHEN** the migration runs
- **THEN** the post's count is unchanged

### Requirement: A derived key is updated only by its maintenance helpers

A statement outside the maintenance helpers SHALL NOT update a derived key, so that no write moves a derived value by hand.

#### Scenario: A set of a derived key outside the helpers is refused by lint

- **GIVEN** an update statement outside the helper module that sets a derived key
- **WHEN** lint runs
- **THEN** lint fails and names the key

### Requirement: A write that changes a contributing row predicts each target's value at once

A write whose entry sets a row that contributes to an aggregate SHALL move each target the row names by the difference the row makes against the held row it replaces, so the viewer sees the new value before the server answers.

#### Scenario: A vote shows its count at once on the post

- **GIVEN** a post whose net count is held
- **WHEN** the viewer votes on the post and the server has not answered
- **THEN** the post's net count shows the count the vote makes

#### Scenario: A vote change moves the count by the difference from the held vote

- **GIVEN** a post with a held vote of one value
- **WHEN** the viewer changes the vote to the other value and the server has not answered
- **THEN** the post's net count moves by the difference between the two values

#### Scenario: A reply shows the counts of the posts above it at once

- **GIVEN** a reply under a post whose ancestors are held
- **WHEN** the viewer creates the reply and the server has not answered
- **THEN** each post above the reply shows its count plus one

#### Scenario: A new reply starts its own count at zero

- **GIVEN** a reply the viewer has just created and the server has not answered
- **WHEN** the reply is shown
- **THEN** its own count shows zero

#### Scenario: A prediction equals the answer it settles to

- **GIVEN** a write whose held rows equal the rows the server holds
- **WHEN** the server answers
- **THEN** the predicted count equals the count the answer carries

### Requirement: A removal predicts a target only when the value it moves from is held and current

A removal SHALL predict the change to each post above it only when the removed row's own aggregate is held at its current version, and otherwise SHALL leave the change to the server's answer.

#### Scenario: A removal with a held subtree count predicts each post above it

- **GIVEN** a comment whose own count is held at its current version
- **WHEN** the viewer removes the comment and the server has not answered
- **THEN** each post above the comment shows its count less the comment and every reply under it

#### Scenario: A removal with no held subtree count waits for its answer

- **GIVEN** a comment whose own count is not held
- **WHEN** the viewer removes the comment
- **THEN** the posts above it keep their held counts until the server answers

### Requirement: A predicted value settles on the answer and drops on a refusal

An answer SHALL replace the held value of each derived field it carries, at the version the answer carries, and SHALL keep the held value of each field it does not carry. The write's predictions SHALL be removed when the write settles, whether it succeeded or was refused.

#### Scenario: An answer replaces the prediction at the version it carries

- **GIVEN** a predicted count and a write that answers with the count at a newer version
- **WHEN** the write settles
- **THEN** the shown count is the answer's count and the prediction is gone

#### Scenario: A count answer keeps the inherited values the post is held with

- **GIVEN** a post held with its inherited values, and a count answer at a newer version that names the counts alone
- **WHEN** the answer arrives
- **THEN** the post's inherited values stay held, so a reply under the post is drawn at once

#### Scenario: A refused write drops its prediction and reads the value back

- **GIVEN** a predicted count and a write the server refuses
- **WHEN** the write settles with its error
- **THEN** the shown count is the held count without the prediction, and the count is read back from the server

#### Scenario: A settled write reads back the values it touched

- **GIVEN** a predicted count and a write the server accepted
- **WHEN** the write settles with its answer
- **THEN** the touched post's counts are read again, so another viewer's change reaches the store

### Requirement: A displayed derived value is the held value plus the predictions still pending

Every display of a derived value SHALL show the held value plus the predictions still pending for it. A read of a row that still has a pending prediction SHALL wait for that prediction to settle and land as the row's last pending prediction settles, since the read is answered on the server's side of every write already kept there and would count such a write twice.

#### Scenario: A read answered during a pending write lands as the write settles

- **GIVEN** a predicted count with its write still pending, and a read of the same post's counts answered at a version that already includes the write
- **WHEN** the read answers before the write settles
- **THEN** the shown count is the held count with the prediction, with the write counted once
- **AND** when the write settles, the read lands and the shown count is the read's count

### Requirement: A derived value read from the server applies under the version rule of the overlay

A derived value read from the server SHALL apply under the version rule the overlay states for its rows, so that an older read in flight never overwrites a newer value.

#### Scenario: An older read never overwrites a newer held value

- **GIVEN** a held value at a version and a read answering the same row at an older version
- **WHEN** the read lands
- **THEN** the held value is unchanged

### Requirement: A copy the client cannot take from a held source waits for its answer

A row whose inherited values come from a source row SHALL take them from the source the client holds, and SHALL wait for its answer when the source is not held, so that no inherited value is shown as fact before it is known.

#### Scenario: A reply to a parent not held shows once its answer arrives

- **GIVEN** a reply whose parent the client does not hold
- **WHEN** the viewer creates the reply
- **THEN** the reply is not shown until the server answers with its inherited values

### Requirement: A counter adds the step its write declares, in the write's own transaction

A write that changes a counter SHALL add the step it declares to that counter within the same batch as the write, so that the counter moves exactly when the write succeeds.

#### Scenario: A join adds one to the uses of its invite

- **GIVEN** an invite with uses below its maximum
- **WHEN** a member joins through the invite
- **THEN** the invite's uses rise by one

#### Scenario: A refused join adds nothing to the uses of its invite

- **GIVEN** an invite already at its maximum uses
- **WHEN** a member tries to join through it
- **THEN** the join is refused and the invite's uses are unchanged

### Requirement: A mention count clears to zero when its room is read

A read of a room SHALL set the reader's mention count to zero, and the reader's view SHALL show zero at once, so that a count the reader has already seen is not shown again.

#### Scenario: Opening a room shows its mention count at zero at once

- **GIVEN** a room whose mention count the reader holds above zero
- **WHEN** the reader opens the room and the server has not answered
- **THEN** the room's mention count shows zero

#### Scenario: A refused clear restores the held mention count

- **GIVEN** a room the reader opened, with its count cleared at once
- **WHEN** the clear is refused by the server
- **THEN** the room's mention count shows the count it held before the clear

### Requirement: A value that crosses a store boundary is repaired from its source when its write fails

A value whose contributing rows are in another store SHALL be repaired by a reconcile that recounts it from its source whenever the write that moved the source fails after the source was written, so that the value converges to its source.

#### Scenario: A failed mention write enqueues a reconcile for its room

- **GIVEN** a message that mentions members, written and then failing to update their counts
- **WHEN** the count update fails
- **THEN** a reconcile for the room is enqueued

#### Scenario: A reconcile recounts the mention count and the last message time from the messages of the room

- **GIVEN** a room whose mention counts and last message time disagree with its messages
- **WHEN** the reconcile runs
- **THEN** each member's mention count and the room's last message time equal the values the messages give

#### Scenario: A burst of failed mention writes queues one reconcile for the room

- **GIVEN** several messages to a room whose mention count updates fail while one reconcile for the room is pending
- **WHEN** the updates fail
- **THEN** only one reconcile for the room is pending

#### Scenario: A pending reconcile the queue never delivers stops blocking the room

- **GIVEN** a reconcile for the room is pending and its job is dead-lettered without running
- **WHEN** a mention count update fails once the queue's retry window has passed
- **THEN** a second reconcile for the room is queued

### Requirement: A value the client cannot predict exactly is answer-only

A derived value whose change the client cannot state exactly SHALL be shown only once the server's answer sets it, so that no value is shown as fact before it is known.

#### Scenario: The storage counter holds its value until the reserve answers

- **GIVEN** an upload whose stored bytes are reserved on the server
- **WHEN** the reserve has not answered
- **THEN** the storage counter shows its value before the reserve, unchanged

#### Scenario: A view count holds its value until the view is counted

- **GIVEN** a resource whose view count is shown
- **WHEN** a view is counted and the server has not answered
- **THEN** the view count shows its value before the view, unchanged

#### Scenario: A counter shows the value its answer carries

- **GIVEN** a counter whose write has been issued
- **WHEN** the write's answer arrives with the counter's value
- **THEN** the counter shows the value the answer carries
