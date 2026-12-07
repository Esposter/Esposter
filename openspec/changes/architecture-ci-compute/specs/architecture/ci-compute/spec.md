## ADDED Requirements

### Requirement: A commit is checked once

A push to `main` SHALL run no CI check on a commit that a run of the queue branch already passed every check of.

#### Scenario: A commit main receives after a green run runs no check

- **GIVEN** a commit with a successful run on the queue branch
- **WHEN** it is pushed to `main`
- **THEN** every check is skipped
- **AND** the run is green

#### Scenario: A commit with no green run is checked

- **GIVEN** a commit whose earlier run failed or did not finish
- **WHEN** it is pushed to `main`
- **THEN** every check runs

### Requirement: Benchmarks run once a day

The benchmarks SHALL run with the nightly and dispatched CI runs, and SHALL NOT run on a push.

#### Scenario: A push runs no benchmark

- **GIVEN** a push to any branch
- **WHEN** its workflows start
- **THEN** none of them runs a benchmark
