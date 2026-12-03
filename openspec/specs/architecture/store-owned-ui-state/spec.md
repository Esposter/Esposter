## Purpose

State a screen shows is set by the store action that causes it, so the screen is right whether or not anything is listening when the cause happens — the standard that keeps a dialog, a panel or a list from depending on a mounted listener to appear.

## Requirements

### Requirement: The action that causes a screen sets the state the screen shows

A store action that opens a dialog, a panel or a list SHALL set the state that shows it in the same call, and SHALL NOT leave that state to a listener on the event bus.

#### Scenario: A dialog is visible as soon as its messages are shown

- **GIVEN** no component is mounted that listens for anything
- **WHEN** a message is shown through the world dialog store
- **THEN** the dialog's visible state is true
- **AND** it is false again once the last message is confirmed

#### Scenario: A failed message does not leave the dialog up

- **GIVEN** a message that fails while it is being shown
- **WHEN** the show settles
- **THEN** the dialog's visible state is false
- **AND** the failure is logged

### Requirement: A bus listener commands a game object and never holds screen state

A listener on the Phaser event bus SHALL only command a game object that no store can reach, and SHALL NOT assign a ref in its own body.

#### Scenario: A listener that assigns a ref is refused

- **GIVEN** a `usePhaserListener` or `phaserEventEmitter.on` callback whose body assigns a ref's value
- **WHEN** the lint pass runs
- **THEN** it reports the assignment
- **AND** the message names the store action that should set the state

#### Scenario: A listener that commands a game object is allowed

- **GIVEN** a listener that places a game object inside a next-tick callback
- **WHEN** the lint pass runs
- **THEN** it reports nothing

### Requirement: An emit says whether it may go unheard

An event on the Phaser bus SHALL be either a command, sent so that one nothing handles is thrown, or a notification, declared as one that may go unheard, and application code SHALL NOT emit on the bus directly.

#### Scenario: A command nothing handles is thrown

- **GIVEN** a command whose receiving game object is not mounted
- **WHEN** the command is sent
- **THEN** the send throws
- **AND** no state changes as if the command had been heard

#### Scenario: A notification nothing is waiting for is not an error

- **GIVEN** a notification and no state waiting for it
- **WHEN** the notification is sent
- **THEN** nothing throws
- **AND** a waiting state, when there is one, is told

#### Scenario: A raw emit is refused

- **GIVEN** a call to `phaserEventEmitter.emit` in application code
- **WHEN** the lint pass runs
- **THEN** it reports the call
- **AND** the message names the command and notification helpers
