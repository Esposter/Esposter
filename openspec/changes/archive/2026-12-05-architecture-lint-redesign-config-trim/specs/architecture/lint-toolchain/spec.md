## ADDED Requirements

### Requirement: The configuration holds no entry that changes nothing

The root lint configuration SHALL hold no entry that changes what lint reports: no switched-off rule that never reports and no entry voided by another.

#### Scenario: An off entry for a rule that never reports

- **GIVEN** a switched-off rule that a planted violation shows would never fire
- **WHEN** the configuration is trimmed
- **THEN** the entry is deleted
- **AND** the rule is left at what the enabled categories give it, which is nothing for a stale name

#### Scenario: An entry voided by a bare rule name

- **GIVEN** a prefixed rule entry that a bare entry of the same rule overrides
- **WHEN** the configuration is trimmed
- **THEN** the voiding entry is respelled with its prefix so the prefixed one takes effect

### Requirement: The configuration states only what departs from the default

Every entry of the root lint configuration SHALL differ from what the enabled categories and the tool's defaults already give: a rule the categories enable is not listed as on, and a rule they leave off is not listed as off, so an entry marks a decision.

#### Scenario: An entry that restates what the categories give

- **GIVEN** an entry that switches a rule on with no options when the enabled categories already enable it
- **WHEN** the configuration is trimmed
- **THEN** the entry is deleted
- **AND** the rule reports exactly what it did

#### Scenario: An entry that departs from the default

- **GIVEN** an entry that carries options, switches off a rule the categories enable, or enables a rule of a local plugin
- **WHEN** the configuration is trimmed
- **THEN** the entry stays

### Requirement: A selector ban a native rule expresses is replaced by it

A selector ban SHALL be replaced by a native rule only when both report the same planted cases.

#### Scenario: A native rule now expresses a ban

- **GIVEN** a selector entry and a native rule that report the same planted cases
- **WHEN** the entry is audited after a bump
- **THEN** the native rule is enabled
- **AND** the entry is deleted

#### Scenario: A native rule that disagrees with the ban

- **GIVEN** a selector entry and a native rule that report different planted cases
- **WHEN** the entry is audited after a bump
- **THEN** the entry stays
- **AND** the difference is recorded

### Requirement: A selector runs only on nodes of a named type

Every selector in the selector-ban lists SHALL name the node type of its subject.

#### Scenario: A selector with no subject type

- **GIVEN** a selector entry whose subject names no node type
- **WHEN** the selector-ban suites run
- **THEN** the suite fails
- **AND** the failure names the entry

#### Scenario: A selector anchored on a node type

- **GIVEN** a selector entry whose subject is a call
- **WHEN** the selector-ban suites run
- **THEN** the suite passes

### Requirement: A local plugin passes the plugin gates

A local lint plugin SHALL cover a convention that is syntactic, found twice, free of a list of the repository's own names, and not already expressed by a stock rule or selector.

#### Scenario: A plugin whose exceptions are a list

- **GIVEN** a plugin whose exceptions are a list of paths or helper names
- **WHEN** it is audited
- **THEN** it is retired to a review rule in its owning skill
- **AND** its directives are deleted

#### Scenario: Two plugin rules enforcing one convention

- **GIVEN** two plugin rules that report the same finding
- **WHEN** they are audited
- **THEN** they are merged into one
