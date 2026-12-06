# architecture/affected-tests Specification

## Purpose

Which tests a push runs, what it diffs against, and when it runs every one, so a push is judged in the time its own changes need.

## Requirements

### Requirement: A push runs the tests its changes can reach

A push SHALL run the test files whose imports reach a file it changed since the base commit, across every project, and no other test file; an import of a sibling package from the app's client environment ends at its built output.

#### Scenario: A change reaches the tests that import it across packages

- **GIVEN** a package whose source another package's tests import
- **WHEN** a push changes that source
- **THEN** both packages' importing tests run
- **AND** the tests that import neither do not

#### Scenario: A docs-only change runs no test

- **GIVEN** a push that changes only markdown files no test imports
- **WHEN** CI runs
- **THEN** no test file is selected
- **AND** the run passes

### Requirement: A change to what every test depends on runs every test

A push that changes a manifest, a build or test configuration, the lockfile, the workspace file or the node version SHALL run every test file.

#### Scenario: A lockfile change runs every test

- **GIVEN** a push that changes only the lockfile
- **WHEN** CI runs
- **THEN** every test file is selected

### Requirement: The base is the nearest commit a run tested

The base commit SHALL be the nearest ancestor of the pushed commit that a successful push run of CI tested, and a push with no such ancestor SHALL run every test file.

#### Scenario: A run that did not finish leaves its changes for the next run

- **GIVEN** a push whose run was cancelled before its tests finished
- **WHEN** the next push to the branch runs
- **THEN** the next run's base is the last commit a successful run tested
- **AND** the cancelled push's changes are inside its selection

#### Scenario: A push with no tested ancestor runs every test

- **GIVEN** a push none of whose ancestors has a successful run
- **WHEN** CI runs
- **THEN** the base cannot be found
- **AND** every test file is selected

### Requirement: The gate passes only when every selected shard passes

The run's gate SHALL fail when any shard failed or was cancelled, and SHALL pass when a shard had no file selected.

#### Scenario: A failed shard fails the gate

- **GIVEN** a push whose selection spans several shards
- **WHEN** one shard's test fails
- **THEN** the gate fails

#### Scenario: A shard with nothing selected passes

- **GIVEN** a push whose selection is smaller than the shard count
- **WHEN** a shard has no file to run
- **THEN** that shard passes
- **AND** the gate reads the other shards' results

### Requirement: A push's coverage report covers the files it changed

A push SHALL emit a coverage report covering the files changed since the base, and the run SHALL upload it as the coverage artifact.

#### Scenario: A push's report covers the changed files

- **GIVEN** a push that changes one file and runs its tests
- **WHEN** the merge job runs
- **THEN** the report lists the changed file with its coverage
- **AND** files the push did not change are absent
