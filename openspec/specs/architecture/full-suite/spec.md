# architecture/full-suite Specification

## Purpose

When every test runs whatever changed, and how a failure there reaches a session, so what a push's selection cannot see is found within a day.

## Requirements

### Requirement: The whole suite runs nightly and on demand

CI SHALL run every test file with whole-repository coverage on a nightly schedule and on a manual dispatch, and a dispatch SHALL test the ref it is given.

#### Scenario: The nightly run tests every file

- **GIVEN** the nightly schedule fires
- **WHEN** CI runs
- **THEN** every test file runs in exactly one shard
- **AND** the report covers the whole repository

#### Scenario: A run on demand tests the ref it is given

- **GIVEN** a dispatch naming `ai/queue`
- **WHEN** CI runs
- **THEN** every test file of that ref's tip runs

### Requirement: Checks that need every suite run only on a whole run

The wake check's gap gate SHALL run only on a whole-suite run, and a push's partial run SHALL NOT fail it.

#### Scenario: A partial run skips the gap gate

- **GIVEN** a push whose selection omits a suite that calls a watched procedure
- **WHEN** CI runs
- **THEN** the gap gate does not run
- **AND** the run does not fail for an uncalled procedure

#### Scenario: A whole run fails on a procedure no suite calls

- **GIVEN** a nightly run in which no suite calls a watched procedure
- **WHEN** the gap gate runs
- **THEN** the run fails naming the procedure

### Requirement: A partial run keeps the other files' durations

The recorded test durations SHALL keep every file a run did not execute at its last duration, so a partial run does not shrink the record.

#### Scenario: A partial run keeps the other files' durations

- **GIVEN** a record holding durations for every file
- **WHEN** a push runs a few files and the merge job saves the record
- **THEN** the files it ran hold their new durations
- **AND** every other file keeps its last duration

### Requirement: A red nightly run is handed to the next session

The resume report SHALL list, for each workflow that runs nightly, its newest nightly or dispatched run on the queue branch when that run failed, with the command that reads its failures, and SHALL report it clear once the newest such run is green.

#### Scenario: A red nightly run is listed on resume

- **GIVEN** the newest nightly run on `ai/queue` failed
- **WHEN** a session runs the resume report
- **THEN** the report names the run and the command that reads its failures
- **AND** it exits non-zero until the row is cleared

#### Scenario: A green nightly run clears the row

- **GIVEN** a red nightly run and a later dispatched run that passed
- **WHEN** a session runs the resume report
- **THEN** the full-suite row reads ok

#### Scenario: A nightly run still running is not a leftover

- **GIVEN** the newest nightly run has not finished
- **WHEN** a session runs the resume report
- **THEN** the full-suite row reads ok
