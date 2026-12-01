# architecture/lint-directives Specification

## Purpose

A disable directive is an exception the repository records in the code, so each one states what forces it. This capability is the admission form a directive's reason takes: one of four kinds, and a rule that checks it.

## Requirements

### Requirement: A directive's reason opens with the kind of constraint that forces it

Every disable directive SHALL carry a reason that opens with one of four kinds: the runtime or host, an upstream defect, a ban's designed exception, or a limit of the type system. The one exception is a `no-await-in-loop` directive, whose reason opens with a shape the sequential-loops page names instead.

#### Scenario: A reason that opens with a kind

- **GIVEN** a directive whose reason opens with the kind of constraint that forces the code
- **WHEN** lint runs
- **THEN** the directive is accepted

#### Scenario: A reason that opens with no kind

- **GIVEN** a directive whose reason opens with no kind
- **WHEN** lint runs
- **THEN** the directive is reported
- **AND** the report names the four kinds

#### Scenario: A loop reason that opens with a shape

- **GIVEN** a directive for an await in a loop whose reason opens with a shape the sequential-loops page names
- **WHEN** lint runs
- **THEN** the directive is accepted as an exception

#### Scenario: An upstream reason without its issue

- **GIVEN** a directive whose reason opens with the upstream kind and names no tracker reference
- **WHEN** lint runs
- **THEN** the directive is reported

### Requirement: A template directive's reason opens with a kind too

Every disable directive in a component's template SHALL carry a reason that opens with one of the same four kinds.

#### Scenario: A template directive with no kind

- **GIVEN** a template directive whose reason opens with no kind
- **WHEN** the workspace checks run
- **THEN** they fail
- **AND** the failure names the file and the directive
