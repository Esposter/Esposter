## Purpose

Oxlint over every script, vize over every component template and the workspace tests over what no linter reads, with the rules that keep each file in one pass, where a ban is written, and the type-aware behaviour lint depends on.

## Requirements

### Requirement: Each file is checked by the pass that reads it, and each rule by one pass only

Every file SHALL be checked by the pass that can read it, and no rule SHALL run in more than one pass.

#### Scenario: A component's script and template

- **GIVEN** a single-file component
- **WHEN** lint runs
- **THEN** oxlint checks its script block
- **AND** vize checks its template

#### Scenario: A file no linter reads

- **GIVEN** a JSON file or a template directive comment
- **WHEN** the repository is checked
- **THEN** a workspace test checks the file

#### Scenario: A rule the fast pass runs

- **GIVEN** a rule the fast pass runs
- **WHEN** lint runs over a file that breaks it
- **THEN** the finding is reported once

#### Scenario: A template rule

- **GIVEN** a rule over a component's template
- **WHEN** lint runs over a template that breaks it
- **THEN** the finding is reported once, by the pass that reads templates

### Requirement: A ban no linter will ever express is recorded as permanent

A ban that no linter can express SHALL be recorded as permanent, so that no audit re-derives it.

#### Scenario: A ban no linter will ever express

- **GIVEN** a ban that no linter will ever ship a rule for
- **WHEN** the ban is recorded
- **THEN** it is noted as permanent

### Requirement: The type-aware rules run in routine lint

The type-aware rules SHALL run in routine lint, and what they report SHALL fail it.

#### Scenario: Routine lint

- **GIVEN** a change to lint
- **WHEN** routine lint runs
- **THEN** the type-aware rules run
- **AND** each one reports at `error`

#### Scenario: An unhandled promise

- **GIVEN** an unhandled promise committed
- **WHEN** routine lint runs
- **THEN** the promise is reported

### Requirement: A deprecated library call fails lint on every run

A call to an API its library has marked deprecated SHALL fail lint on every run.

#### Scenario: Code calls a deprecated engine API

- **GIVEN** code that calls an API its library has marked deprecated
- **WHEN** lint runs
- **THEN** the call is reported before it is committed

### Requirement: Plugin mod folders are linted without the rule that queries their overloads

The plugin mod folders SHALL be linted without the type-aware rule that queries their overloads, while every other rule still runs there.

#### Scenario: Linting a plugin mod folder

- **GIVEN** a plugin mod folder with async hooks
- **WHEN** lint runs over it
- **THEN** the overload rule does not run there
- **AND** every other rule still applies

### Requirement: Bundled HTML element data records the standard it was crawled from

A bundled copy of the HTML element data SHALL record the release and the standard date it was crawled from.

#### Scenario: The element data is refreshed

- **GIVEN** the bundled element data is due for a refresh
- **WHEN** it is refreshed
- **THEN** the standard is crawled again
- **AND** the recorded release and date are updated

### Requirement: The whole repository is linted in one run

The repository's lint SHALL cover every package in one run, oxlint over the scripts and vize over the templates side by side.

#### Scenario: Linting the whole repository

- **GIVEN** a checkout of the whole repository
- **WHEN** lint runs over everything
- **THEN** the fast pass covers every package
- **AND** it finishes in under a minute

#### Scenario: A component's template is linted

- **GIVEN** a single-file component whose template breaks a template rule
- **WHEN** lint runs
- **THEN** the finding is reported
- **AND** no rule reads the component's script twice

### Requirement: A ban is written in the first host a planted violation proves

A ban SHALL be written in the first mechanism that a planted violation shows can express it.

#### Scenario: Choosing the mechanism for a ban

- **GIVEN** a candidate ban
- **WHEN** a planted violation is run through the candidate mechanism
- **THEN** the mechanism reports the violation
- **AND** that mechanism is chosen

#### Scenario: A selector ban the plugin cannot run

- **GIVEN** a selector ban whose selector the selector plugin cannot match
- **WHEN** its planted violation is run
- **THEN** the violation is not reported
- **AND** the ban is written as a visitor in the same plugin instead

### Requirement: Lint runs without the classic TypeScript compiler

The lint SHALL run every rule without loading the classic TypeScript compiler. No manifest SHALL declare it, because the app's Vue compiler compiles every component without it, as [the Vize compiler design](../vize-compiler/design.md) sets out, and no lint tool SHALL resolve it from the repository root.

#### Scenario: The classic compiler installed nowhere

- **GIVEN** the workspace's manifests
- **WHEN** they are read for the classic TypeScript compiler
- **THEN** no manifest declares it
- **AND** no lint step loads it

#### Scenario: A lint tool that needs the classic compiler

- **GIVEN** a lint tool added that loads the classic TypeScript compiler
- **WHEN** lint runs
- **THEN** the lint fails
- **AND** the failure names the compiler it could not load

### Requirement: Manifests and JSON files are checked without a linter

Every tracked JSON file and package manifest SHALL be checked for validity and for banned dependencies by the workspace checks.

#### Scenario: A manifest names a banned dependency

- **GIVEN** a package manifest that lists a dependency with a recorded replacement
- **WHEN** the workspace checks run
- **THEN** they fail
- **AND** the failure names the dependency and its replacement

#### Scenario: A JSON file holds a duplicate key

- **GIVEN** a tracked JSON file with the same key twice in one object
- **WHEN** the workspace checks run
- **THEN** they fail
- **AND** the failure names the file and the key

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

A selector ban SHALL be replaced by a native rule only when the native rule reports every planted case the selector reports. A native rule that also reports a correct case the selector misses, such as a destructured form of the same read, replaces it.

#### Scenario: A native rule that reports more

- **GIVEN** a native rule that reports every case a selector reports and a further case that breaks the same convention
- **WHEN** the entry is audited
- **THEN** the native rule replaces the selector

#### Scenario: A native rule now expresses a ban

- **GIVEN** a selector entry and a native rule that report the same planted cases
- **WHEN** the entry is audited after a bump
- **THEN** the native rule is enabled
- **AND** the entry is deleted

#### Scenario: A native rule that disagrees with the ban

- **GIVEN** a selector entry and a native rule that misses a case the selector reports
- **WHEN** the entry is audited after a bump
- **THEN** the entry stays
- **AND** the difference is recorded

### Requirement: Every native restriction entry is held by a planted violation

Every entry of the native property, global and import lists SHALL be planted by a suite that fails by name when the entry reports nothing.

#### Scenario: An entry the backend does not read

- **GIVEN** a native restriction entry the backend reports nothing for
- **WHEN** the native restriction suite runs
- **THEN** the suite fails
- **AND** the failure names the entry

#### Scenario: A new entry

- **GIVEN** an entry added to a native restriction list
- **WHEN** the native restriction suite runs
- **THEN** the entry is planted with no change to the suite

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

### Requirement: Bans that give the same advice are one entry

Two selector entries in one list that carry the same message SHALL be one entry whose selector lists their shapes.

#### Scenario: Two entries with one message

- **GIVEN** two entries in one list whose messages say the same thing
- **WHEN** the list is audited
- **THEN** they are one entry with one message
- **AND** each shape keeps a fixture

#### Scenario: Two entries with different advice

- **GIVEN** two entries whose messages name different fixes
- **WHEN** the list is audited
- **THEN** they stay two entries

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

### Requirement: A component's script binds each prop it reads, never its whole props object

A component's script SHALL NOT bind its whole props object to a name, so that each prop the script reads is bound by its own destructure of `defineProps`.

#### Scenario: a component binds its props object to a name

- **GIVEN** a component whose script assigns the result of `defineProps` to a name
- **WHEN** lint runs
- **THEN** the lint reports the assignment
- **AND** the finding names the destructure to write instead

#### Scenario: a component destructures the props it reads

- **GIVEN** a component whose script reads a prop through a destructure of `defineProps`
- **WHEN** lint runs
- **THEN** the lint reports nothing for the component

#### Scenario: a component that only its template reads leaves its props unbound

- **GIVEN** a component whose script calls `defineProps` with no binding, because its template alone reads the props
- **WHEN** lint runs
- **THEN** the lint reports nothing for the component

#### Scenario: a component forwards its whole props object to a native element

- **GIVEN** a component whose props object is spread onto a native element as a whole
- **WHEN** its binding carries a disable directive naming the pass-through and its kind
- **THEN** the lint reports nothing for that binding
