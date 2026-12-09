# image-studio/generation Specification

## Purpose

Turns a prompt into an image on the visitor's device, which the visitor can follow, cancel and save.

## Requirements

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

The page SHALL fail a generation whose GPU device is lost or whose allocation is refused with a message saying to try again with a smaller image size or fewer steps, and the next generation SHALL run on new sessions.

#### Scenario: A lost GPU device fails the generation with a message

- **GIVEN** a generation in progress
- **WHEN** the GPU device is lost
- **THEN** the page shows a message saying to try again with a smaller image size or fewer steps
- **AND** the next generation creates its sessions again

### Requirement: A prompt longer than the text encoder reads is refused

The pipeline SHALL refuse a prompt or negative prompt whose tokens, system prefix counted, are more than the text encoder reads, before the encoder, denoiser or decoder runs, and SHALL NOT cut its text short. The page SHALL say which of the two to shorten, and that text SHALL stay in its field.

#### Scenario: A cold worker loads but runs nothing

- **GIVEN** a worker that has not loaded the model
- **WHEN** the user makes an image from a prompt over the limit
- **THEN** the model's sessions may load, but none of them runs

#### Scenario: A prompt of the token limit is generated

- **GIVEN** a prompt whose tokens, prefix included, are exactly the encoder's limit
- **WHEN** the user makes an image from it
- **THEN** the image is generated from the whole prompt

#### Scenario: A prompt one token over the limit is refused

- **GIVEN** a prompt whose tokens, prefix included, are one more than the encoder's limit
- **WHEN** the user makes an image from it
- **THEN** no text encoder, denoiser or decoder run
- **AND** the page shows "Your prompt is too long. Shorten it and try again."
- **AND** the prompt is still in the form

#### Scenario: A negative prompt one token over the limit is refused

- **GIVEN** a negative prompt whose tokens, prefix included, are one more than the encoder's limit
- **WHEN** the user makes an image from it
- **THEN** no text encoder, denoiser or decoder run
- **AND** the page shows "Your negative prompt is too long. Shorten it and try again."
- **AND** the negative prompt is still in the panel

#### Scenario: The default negative prompt never trips the refusal

- **GIVEN** the studio's default negative prompt, with the system prefix counted
- **THEN** it is well under the encoder's limit, so a generation with the defaults is only refused for a prompt the reader wrote

### Requirement: A saved image carries its settings

A saved image SHALL carry its prompt, negative prompt, seed, size, steps, model, sampler, guidance and the hash of the lock that names the model's files in the file.

#### Scenario: A saved image carries its settings

- **GIVEN** an image generated at the detailed size in thirty steps
- **WHEN** the user saves it
- **THEN** the PNG's text chunks hold the prompt, the negative prompt, the seed, the size of 1024, the steps of 30, the model, the sampler, the guidance and the lock's hash

### Requirement: Studio Fills The Page

Once the model is ready, the page SHALL use the full width of its parent, with the image in the main column and the prompt beside the button that creates it.

#### Scenario: the page fills a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the page is as wide as its parent

### Requirement: Settings Panel

The generation settings SHALL sit in a panel to the right of the image, holding every option and the model's details: its name, its download size, its licence links and the graphics memory each size needs. The middle column SHALL hold the image alone, as a square as large as the space the prompt composer leaves allows, with the composer pinned beneath it and always in view. The image's own actions SHALL sit on its corner, and that column and the document SHALL NOT scroll at any window size.

#### Scenario: the settings sit in a panel beside the image on a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the settings show to the right of the image
- **AND** the image, the composer and every control fit the window without a scrollbar

#### Scenario: a narrow window opens the settings from a button

- **GIVEN** a narrow window
- **WHEN** the reader presses the settings button
- **THEN** the panel opens

### Requirement: Chosen Settings

The panel SHALL offer the image size, the seed and the step count, and under Advanced the negative prompt and the guidance scale; an image SHALL be made with the values shown.

#### Scenario: an image is made with the panel's settings

- **GIVEN** the reader has chosen a size, a seed and a step count
- **WHEN** they create an image
- **THEN** the image is made with those values

#### Scenario: a new random seed replaces the panel's seed

- **GIVEN** the panel holds a seed
- **WHEN** the reader presses the dice inside the seed field
- **THEN** the panel holds a different seed, and the next image is made with it

### Requirement: A prompt becomes an image with the panel's settings

The page SHALL turn a prompt into an image on the device at the size, with the seed and the steps the settings panel holds, sending no request that carries the prompt.

#### Scenario: A prompt becomes an image

- **GIVEN** a loaded model
- **WHEN** the user generates from a prompt
- **THEN** the pipeline runs the text encoder once, the denoiser once per step and the decoder once
- **AND** an image of the chosen size is shown

#### Scenario: Creates use the panel's seed

- **GIVEN** a loaded model and a seed the panel holds
- **WHEN** the user creates two images from the same prompt
- **THEN** both generations carry that seed

#### Scenario: Generating sends no request

- **GIVEN** a loaded model
- **WHEN** the user generates from a prompt
- **THEN** no network request is made
