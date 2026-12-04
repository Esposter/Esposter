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

### Requirement: The census counts every disable directive by the rule it names

The census SHALL report every disable directive in the tracked tree, grouped by the rule it names and by whether it covers a line, a block or a whole file.

#### Scenario: Counting the directives of one rule

- **GIVEN** tracked files carrying directives for several rules
- **WHEN** the census runs
- **THEN** each rule is listed with how many directives name it
- **AND** each count splits by line, block and file scope

#### Scenario: A directive naming no rule

- **GIVEN** a directive that names no rule
- **WHEN** the census runs
- **THEN** it is listed under its own heading, apart from every rule's count

#### Scenario: A directive quoted inside a fixture is not counted

- **GIVEN** a lint suite whose fixture text contains a directive
- **WHEN** the census runs
- **THEN** the quoted directive is not counted

### Requirement: The census reports what each rule finds once its directives are removed

The census SHALL lint a disposable copy of the committed tree whose directives are neutralised, and SHALL report every finding by rule and, for the selector-ban rule, by the entry that reported it.

#### Scenario: A suppressed finding is attributed to its rule

- **GIVEN** a tree whose only violation of a rule sits under a directive
- **WHEN** the census runs
- **THEN** that rule is reported with one finding

#### Scenario: A selector ban finding is attributed to its entry

- **GIVEN** a directive silencing one entry of a selector-ban list
- **WHEN** the census runs
- **THEN** the finding is attributed to that entry's list and message, not to the plugin rule alone

#### Scenario: The working tree is never edited

- **GIVEN** a checkout with uncommitted edits
- **WHEN** the census runs
- **THEN** no file of the checkout changes
- **AND** the copy is removed afterwards

#### Scenario: A copy that cannot lint produces no counts

- **GIVEN** a copy whose lint backend fails to start
- **WHEN** the census runs
- **THEN** it fails naming the step that failed
- **AND** it prints no counts

#### Scenario: The report names the commit it read

- **GIVEN** a checkout with uncommitted edits
- **WHEN** the census runs
- **THEN** the report names the commit it linted
- **AND** the uncommitted edits are not in what it linted

### Requirement: The census ranks the reasons that repeat

The census SHALL list the reasons that recur across directives, most repeated first, with the rule each is written under.

#### Scenario: A reason repeated across files

- **GIVEN** the same reason written under one rule in several files
- **WHEN** the census runs
- **THEN** the reason is listed with how many directives carry it and the rule they name

#### Scenario: A reason that differs only in line wrapping

- **GIVEN** one reason wrapped differently across two block comments
- **WHEN** the census runs
- **THEN** the two are counted as one reason

### Requirement: The census probes the rules the configuration turns off

The census SHALL report, for each rule the root configuration turns off, how many findings it would give if it were on.

#### Scenario: An off rule that would report

- **GIVEN** a rule the configuration turns off that the tree violates
- **WHEN** the census runs
- **THEN** the rule is listed with its finding count

#### Scenario: An off rule that would report nothing

- **GIVEN** a rule the configuration turns off that the tree never violates
- **WHEN** the census runs
- **THEN** the rule is listed as a deletion candidate
- **AND** the report says a planted violation must confirm the rule fires before the entry is deleted

### Requirement: A ban nothing violates is reported as clean

The census SHALL report a selector-ban entry with no findings as clean, never as unused.

#### Scenario: A selector ban with no findings

- **GIVEN** a selector-ban entry that no site violates
- **WHEN** the census runs
- **THEN** the entry is listed as clean
- **AND** it is not offered as a deletion candidate
