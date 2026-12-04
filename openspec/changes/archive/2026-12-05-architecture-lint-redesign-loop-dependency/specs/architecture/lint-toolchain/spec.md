## ADDED Requirements

### Requirement: An await in a loop is not reported when the next iteration depends on it

The lint SHALL NOT report an await inside a loop when the loop's own text shows the next iteration reading the awaited result or being decided by it, and SHALL report every other await in a loop.

#### Scenario: A cursor carried from one page to the next

- **GIVEN** a loop that awaits a page and reads its cursor in the next iteration's call
- **WHEN** lint runs
- **THEN** the await is not reported

#### Scenario: A retry that runs again only on failure

- **GIVEN** a loop whose await sits in a try block that leaves the loop on success
- **WHEN** lint runs
- **THEN** the await is not reported

#### Scenario: A loop that stops at the first answer

- **GIVEN** a loop that awaits a probe and leaves the loop when its result is truthy
- **WHEN** lint runs
- **THEN** the await is not reported

#### Scenario: An independent write per element

- **GIVEN** a loop that awaits a write per element and reads no earlier result
- **WHEN** lint runs
- **THEN** the await is reported

#### Scenario: An accumulator is not a dependency

- **GIVEN** a loop that adds each awaited result into a running total
- **WHEN** lint runs
- **THEN** the await is reported

### Requirement: A loop held in order by something its text cannot show keeps a shape-named directive

A loop held in sequence by a dependency its text does not show SHALL be reported, and SHALL be cleared only by a directive whose reason opens with a shape the sequential-loops page names.

#### Scenario: A one-device loop with a named shape

- **GIVEN** a loop awaiting a job on a device that runs one job at a time, with a directive opening with that shape
- **WHEN** lint runs
- **THEN** nothing is reported

#### Scenario: A one-device loop without a directive

- **GIVEN** the same loop with no directive
- **WHEN** lint runs
- **THEN** the await is reported
