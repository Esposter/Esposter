# infra/claude-interface/genshin-mods/stall Specification

## Purpose

Tells a session once a background agent or command it started has been silent for ten minutes, so a stalled run is noticed, and changes nothing else.

## Requirements

### Requirement: A background run silent for ten minutes is reported once

The stall watch SHALL submit one prompt to the session when a background agent or command it follows has produced no new output for ten minutes, naming that run, how long it has been silent, and the three steps the session takes next.

#### Scenario: A background command silent for ten minutes

- **GIVEN** a background command that has produced no new output for ten minutes
- **WHEN** the stall watch checks
- **THEN** the session is sent one prompt naming the command and its ID
- **AND** the prompt says how many minutes it has been silent
- **AND** the prompt names the three steps: inspect what it waits on, stop it, restart it narrower

#### Scenario: A background agent silent for ten minutes

- **GIVEN** a background agent still working whose transcript has not been written for ten minutes
- **WHEN** the stall watch checks
- **THEN** the session is sent one prompt naming the agent and its ID

#### Scenario: Output inside the ten minutes

- **GIVEN** a background command whose output was written nine minutes ago
- **WHEN** the stall watch checks
- **THEN** no prompt is sent

#### Scenario: A run already reported

- **GIVEN** a background command the session has already been told is stalled, still silent
- **WHEN** the stall watch checks again
- **THEN** no further prompt is sent for it

### Requirement: The watch stops and changes no background work

The stall watch SHALL NOT stop, kill, restart or alter any background agent or command, whether or not it reports one.

#### Scenario: A stalled command keeps running

- **GIVEN** a background command the session has been told is stalled
- **WHEN** the report has been sent
- **THEN** the command is still running

### Requirement: Finished work is never reported

The stall watch SHALL NOT report a background agent or command that has finished, and SHALL stop following a command once its output has ended, including a command already reported as stalled.

#### Scenario: An agent that has ended

- **GIVEN** a background agent the engine no longer lists as working
- **WHEN** the stall watch checks
- **THEN** no prompt is sent for it and it is no longer followed

#### Scenario: A command whose output has ended

- **GIVEN** a background command, silent for the threshold, whose output file ends with the line the engine writes when it ends a command
- **WHEN** the stall watch checks
- **THEN** no prompt is sent for it and it is no longer followed

#### Scenario: A command reported as stalled whose output later ends

- **GIVEN** a background command the session has been told is stalled
- **WHEN** its output file ends with the line the engine writes when it ends a command, and the stall watch checks again
- **THEN** no further prompt is sent for it and it is no longer followed

#### Scenario: A command whose output cannot be read

- **GIVEN** a background command, silent for the threshold, whose output file cannot be read
- **WHEN** the stall watch checks
- **THEN** no prompt is sent for it and it is no longer followed

### Requirement: Nothing is reported while no background run is followed

The stall watch SHALL send no prompt while no background agent or command is followed, including while the session is idle.

#### Scenario: A session with no background work

- **GIVEN** a session that has started no background agent or command
- **WHEN** the stall watch checks
- **THEN** no prompt is sent

### Requirement: The watch is switched by its own command

The stall watch SHALL be on by default, and `/stall off` SHALL stop its prompts while `/stall on` restores them.

#### Scenario: Turning the watch off

- **GIVEN** the watch is off
- **WHEN** a background command has been silent for ten minutes
- **THEN** no prompt is sent

#### Scenario: A run launched while the watch is off

- **GIVEN** the watch is off when a background command starts
- **WHEN** the watch is turned back on and the command has been silent for ten minutes
- **THEN** no prompt is sent for that command
