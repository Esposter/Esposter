## ADDED Requirements

### Requirement: A removed published export is a breaking change in the changelog

A release SHALL fail when a published package stops exporting a name it exported at the last tag and no commit since that tag types the removal as breaking, so that the changelog shows every removal a consumer can break on.

#### Scenario: A release with a removed published export and no breaking marker fails the gate

- **GIVEN** a published package whose entry exported a name at the last tag and no longer exports it
- **AND** no commit since the last tag is typed `feat!` or carries a `BREAKING CHANGE:` footer
- **WHEN** the release gate runs
- **THEN** the gate fails
- **AND** it names the package and the removed name

#### Scenario: A removal typed as breaking passes the gate

- **GIVEN** the same removed name
- **AND** the commit that removes it is typed `feat!`
- **WHEN** the release gate runs
- **THEN** the gate passes
- **AND** the changelog lists the removal under the breaking changes

#### Scenario: An app or scripts member's removal is not checked

- **GIVEN** a name removed from a member under `apps/` or `scripts`
- **WHEN** the release gate runs
- **THEN** the check ignores it, since nothing from those members is published
