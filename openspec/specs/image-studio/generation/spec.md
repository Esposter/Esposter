# image-studio/generation Specification

## Purpose

Turns a prompt into an image on the visitor's device, which the visitor can follow, cancel and save.

## Requirements

### Requirement: A prompt becomes an image on the device

The page SHALL turn a prompt into an image on the device at the size its Detailed switch chooses, taking the steps its settings hold, twenty unless the reader picks another count, and a new seed for each Create, sending no request that carries the prompt.

#### Scenario: A prompt becomes an image

- **GIVEN** a loaded model
- **WHEN** the user generates from a prompt
- **THEN** the pipeline runs the text encoder once, the denoiser once per step and the decoder once
- **AND** an image of the chosen size is shown

#### Scenario: Each Create draws its own seed

- **GIVEN** a loaded model
- **WHEN** the user creates two images from the same prompt
- **THEN** the two generations carry different seeds

#### Scenario: Generating sends no request

- **GIVEN** a loaded model
- **WHEN** the user generates from a prompt
- **THEN** no network request is made

### Requirement: A generation can be cancelled between steps

The pipeline SHALL stop a cancelled generation before its next denoising step and produce no image.

#### Scenario: Cancelling stops the generation before its next step

- **GIVEN** a generation of eight steps
- **WHEN** the user cancels it during its third step
- **THEN** no fourth step runs
- **AND** the cancelled generation shows no image, the one before it staying

#### Scenario: Leaving the page stops the generation

- **GIVEN** a generation is running
- **WHEN** the user leaves the page
- **THEN** the generation is cancelled

### Requirement: A generation the GPU cannot hold fails with a way forward

The page SHALL fail a generation whose GPU device is lost or whose allocation is refused with a message saying to try again, without Detailed if it was on, and the next generation SHALL run on new sessions.

#### Scenario: A lost GPU device fails the generation with a message

- **GIVEN** a generation in progress
- **WHEN** the GPU device is lost
- **THEN** the page shows a message saying to try again, without Detailed if it was on
- **AND** the next generation creates its sessions again

### Requirement: A saved image carries its settings

A saved image SHALL carry its prompt, seed, size, steps, model, sampler, guidance and the hash of the lock that names the model's files in the file.

#### Scenario: A saved image carries its settings

- **GIVEN** an image generated at the detailed size
- **WHEN** the user saves it
- **THEN** the PNG's text chunks hold the prompt, the seed, the size of 1024, the steps of 8, the model, the sampler, the guidance and the lock's hash
