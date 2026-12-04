## ADDED Requirements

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
