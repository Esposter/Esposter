## MODIFIED Requirements

### Requirement: A local plugin passes the plugin gates

A local lint plugin SHALL cover a convention that is syntactic, found twice, free of a list that grows with the repository, and not already expressed by a stock rule or selector. The only lists a plugin MAY carry are ones the repository cannot outgrow: the construct's own domain as a scope, the mechanism's own definition sites, and a library's vocabulary.

#### Scenario: A plugin whose exceptions are a list

- **GIVEN** a plugin whose exceptions are a list of the repository's own paths, helper names or suffixes
- **WHEN** it is audited
- **THEN** it is retired to a review rule in its owning skill
- **AND** its directives are deleted

#### Scenario: A plugin exempt only where the mechanism is defined

- **GIVEN** a plugin whose only exemption is the files that construct the mechanism it guards
- **WHEN** it is audited
- **THEN** the plugin stays
- **AND** a site that is not one of those definition sites is reported, whatever it is named

#### Scenario: Two plugin rules enforcing one convention

- **GIVEN** two plugin rules that report the same finding
- **WHEN** they are audited
- **THEN** they are merged into one

## ADDED Requirements

### Requirement: An unused disable directive fails the lint

A disable directive with nothing left to suppress SHALL be reported where it sits, and the fixing run SHALL delete it.

#### Scenario: A directive its change left with nothing to suppress

- **GIVEN** a disable directive above code that no longer breaks the rule it names
- **WHEN** lint runs
- **THEN** the directive is reported
- **AND** the fixing run deletes it

### Requirement: A cast is reasoned wherever code ships and free in a test double

The unsafe type assertion rule SHALL hold every file that runs in production, and SHALL be off by one scoped entry over the trees whose construct is a test double.

#### Scenario: A cast in shipped code

- **GIVEN** a type assertion in a file that runs in production
- **WHEN** lint runs
- **THEN** the assertion is reported until a directive gives its reason

#### Scenario: A cast in a test double

- **GIVEN** a partial fake cast to the type its consumer takes, in a test, bench or fixture file or in the mock package
- **WHEN** lint runs
- **THEN** nothing is reported
- **AND** no directive carries the reason
