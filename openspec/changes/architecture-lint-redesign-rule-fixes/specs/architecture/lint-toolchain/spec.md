## ADDED Requirements

### Requirement: A rule does not report an annotation the compiler settings require

The lint SHALL NOT report a type annotation that a package's compiler settings require, while still reporting an annotation that repeats what a literal already says.

#### Scenario: An annotation isolated declarations requires

- **GIVEN** an exported regular expression constant annotated with its type in a package built with isolated declarations
- **WHEN** lint runs
- **THEN** the annotation is not reported

#### Scenario: An annotation nothing requires

- **GIVEN** a constant annotated as a number and initialized with a number literal
- **WHEN** lint runs
- **THEN** the annotation is reported

### Requirement: A rule does not report the form a hooks module's bundler requires

The lint SHALL NOT report the function style of a hooks module that the bundler forces, and SHALL still report it everywhere else.

#### Scenario: A function declaration in a hooks module

- **GIVEN** a function declaration in a hooks module
- **WHEN** lint runs
- **THEN** its style is not reported

#### Scenario: A function declaration outside a hooks module

- **GIVEN** a function declaration that an arrow could replace, outside a hooks module
- **WHEN** lint runs
- **THEN** its style is reported

### Requirement: A message to a window names its target origin and a message to a worker does not

The lint SHALL report a message posted to a window without a target origin, and SHALL NOT report a message posted to a worker.

#### Scenario: A worker posting a message

- **GIVEN** a message posted to a worker with no origin
- **WHEN** lint runs
- **THEN** nothing is reported

#### Scenario: A window posting without a target origin

- **GIVEN** a message posted to a window with no target origin
- **WHEN** lint runs
- **THEN** the call is reported

### Requirement: An upstream typing defect is held by one scoped entry that names its issue

A rule switched off for an upstream defect SHALL be switched off by one scoped configuration entry that names the upstream issue, never by a directive at each site.

#### Scenario: A site of an upstream typing defect

- **GIVEN** code in a tree built on the graphics library that trips the defect
- **WHEN** lint runs
- **THEN** the site is not reported
- **AND** the configuration entry that allows it names the upstream issue

#### Scenario: An upstream defect that is fixed

- **GIVEN** a release that fixes the defect
- **WHEN** the scoped entry is removed and lint runs
- **THEN** nothing is reported in those trees
