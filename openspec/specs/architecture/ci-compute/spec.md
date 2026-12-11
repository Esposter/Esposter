# architecture/ci-compute Specification

## Purpose

Which work CI leaves out of a push, so a runner is not spent on what is already being checked or only has to hold within a day.

## Requirements

### Requirement: A commit is checked once

A push to `main` SHALL run no CI check on a commit whose run on the queue branch passes every check, waiting for that run when it is still going.

#### Scenario: A commit main receives after a green run runs no check

- **GIVEN** a commit with a successful run on the queue branch
- **WHEN** it is pushed to `main`
- **THEN** every check is skipped
- **AND** the run is green

#### Scenario: A run still going is waited for

- **GIVEN** a commit whose run on the queue branch has not finished
- **WHEN** it is pushed to `main` and that run then passes
- **THEN** every check is skipped

#### Scenario: A commit whose queue run was cancelled is checked

- **GIVEN** a commit whose run on the queue branch was cancelled
- **WHEN** it is pushed to `main`
- **THEN** every check runs

#### Scenario: A commit whose queue run failed fails at once

- **GIVEN** a commit whose run on the queue branch failed
- **WHEN** it is pushed to `main`
- **THEN** the run on `main` fails
- **AND** no check runs

### Requirement: Benchmarks run once a day

The benchmarks SHALL run nightly and on dispatch, and SHALL NOT run on a push.

#### Scenario: A push runs no benchmark

- **GIVEN** a push to any branch
- **WHEN** its workflows start
- **THEN** none of them runs a benchmark
