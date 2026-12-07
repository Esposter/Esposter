## ADDED Requirements

### Requirement: The tests a push affects are selected once

A push run SHALL work out its affected test files once, SHALL start only as many shards as those files need, and SHALL start none when there are none.

#### Scenario: A push that affects no test starts no shard

- **GIVEN** a push whose changes no test file reaches
- **WHEN** CI runs
- **THEN** no shard starts
- **AND** the run passes

#### Scenario: A small selection starts fewer shards

- **GIVEN** a push that affects fewer test files than one shard takes
- **WHEN** CI runs
- **THEN** one shard runs every selected file

### Requirement: The gate passes only when the selection and its shards succeed

The run's gate SHALL fail when the selection or any shard did not succeed, and SHALL pass when no shard was needed.

#### Scenario: A failed shard fails the gate

- **GIVEN** a push whose selection spans several shards
- **WHEN** one shard's test fails
- **THEN** the gate fails

#### Scenario: A failed selection fails the gate

- **GIVEN** a push whose selecting job failed
- **WHEN** the gate runs
- **THEN** the gate fails

## MODIFIED Requirements

### Requirement: The base is the nearest commit a run tested

The base commit SHALL be the nearest ancestor of the pushed commit whose tests a push run of CI passed, whatever that run's other checks reported, and a push with no such ancestor SHALL run every test file.

#### Scenario: A run that did not finish leaves its changes for the next run

- **GIVEN** a push whose run was cancelled before its tests finished
- **WHEN** the next push to the branch runs
- **THEN** the next run's base is the last commit whose tests passed
- **AND** the cancelled push's changes are inside its selection

#### Scenario: A red lint run does not widen the next selection

- **GIVEN** a push whose tests passed and whose lint failed
- **WHEN** the next push runs
- **THEN** its base is that push's commit

#### Scenario: A push with no tested ancestor runs every test

- **GIVEN** a push none of whose ancestors has passing tests
- **WHEN** CI runs
- **THEN** the base cannot be found
- **AND** every test file is selected

## REMOVED Requirements

### Requirement: The gate passes only when every selected shard passes

**Reason**: shards are sized to the selection, so no shard starts with nothing to run, and the selection itself can now fail.

**Migration**: the gate requirement added above replaces it.
