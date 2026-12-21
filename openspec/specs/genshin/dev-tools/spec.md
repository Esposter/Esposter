# genshin/dev-tools Specification

## Purpose

An agent's way to read the game and put it in a state: one registry of typed commands in the development build, called as `window.__dev.run`, with no interface of its own and no part of it in a production build.

## Requirements

### Requirement: The commands exist only in a development build

The game SHALL offer its commands on `window.__dev` in a development build, SHALL register none in a production build, and SHALL draw no developer interface in either.

#### Scenario: Development build registers the commands

- **GIVEN** the game runs from the development server
- **WHEN** the world loads
- **THEN** the commands are reachable through `window.__dev` and nothing is drawn for them

#### Scenario: Production build registers none

- **GIVEN** the game runs from a production build
- **WHEN** the world loads
- **THEN** no command is registered

### Requirement: A line runs a registered command

A line SHALL run as the command named first with the arguments after it, and SHALL return the command's result or its error.

#### Scenario: Valid line runs and reports

- **GIVEN** the command `time` is registered
- **WHEN** an agent runs `time 21:00`
- **THEN** the game's clock is set to nine in the evening and the result is returned

#### Scenario: Bad argument runs nothing

- **GIVEN** the command `give` takes an item name and then a count
- **WHEN** an agent runs `give Mora lots`
- **THEN** the command does not run and the error and the usage are returned

#### Scenario: Unknown name is refused

- **WHEN** an agent runs a name no command has
- **THEN** the error says the command is unknown and lists the names that contain it

#### Scenario: Command whose state is not mounted says so

- **GIVEN** the command `heal` was registered by a session that is no longer mounted
- **WHEN** an agent runs `heal`
- **THEN** the error says the command is not available here

### Requirement: A command's result is structured and compact

A command SHALL return `ok` with a value, or `ok: false` with an error and its usage, and the value SHALL be a count, a rounded number or a name rather than a dump.

#### Scenario: Automation receives data

- **WHEN** an agent runs `state`
- **THEN** it receives the position, place, hour, weather, health and party as one record
