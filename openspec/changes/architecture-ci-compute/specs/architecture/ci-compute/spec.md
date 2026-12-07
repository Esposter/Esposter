## ADDED Requirements

### Requirement: A commit is checked once

CI SHALL run no check on a commit that an earlier run already passed every check of.

#### Scenario: A commit main receives after a green run runs no check

- **GIVEN** a commit with a successful run on the queue branch
- **WHEN** it is pushed to `main`
- **THEN** every check is skipped
- **AND** the run is green

#### Scenario: A commit with no green run is checked

- **GIVEN** a commit whose earlier run failed or did not finish
- **WHEN** it is pushed to `main`
- **THEN** every check runs

#### Scenario: A commit main receives is not scanned again

- **GIVEN** a commit scanned on the default branch
- **WHEN** it is pushed to `main`
- **THEN** no code scan starts

### Requirement: Benchmarks run once a day

The benchmarks SHALL run on a daily schedule and on demand, and SHALL NOT run on a push.

#### Scenario: A push runs no benchmark

- **GIVEN** a push to any branch
- **WHEN** its workflows start
- **THEN** none of them runs a benchmark

### Requirement: Updates that merge themselves arrive together

The minor and patch updates that no rule holds apart SHALL be proposed in one branch.

#### Scenario: Two minor updates share one branch

- **GIVEN** two packages no rule groups, each with a new minor version
- **WHEN** Renovate runs
- **THEN** one branch holds both updates
