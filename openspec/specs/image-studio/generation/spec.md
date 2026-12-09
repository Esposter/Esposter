# image-studio/generation Specification

## Purpose

Turns a prompt and its settings into an image on the visitor's device, which the visitor can follow and cancel.

## Requirements

### Requirement: A cancelled generation stops before its next step

The pipeline SHALL stop a cancelled generation before its next denoising step and produce no image from it.

#### Scenario: Cancelling stops the generation before its next step

- **GIVEN** a generation of eight steps
- **WHEN** the user cancels it during its third step
- **THEN** no fourth step runs
- **AND** the cancelled generation shows no image, the one before it staying

### Requirement: Leaving the page cancels a generation

The page SHALL cancel a generation that is running when the user leaves the page.

#### Scenario: Leaving the page stops the generation

- **GIVEN** a generation is running
- **WHEN** the user leaves the page
- **THEN** the generation is cancelled

### Requirement: A GPU failure fails the generation with a way forward

The page SHALL fail a generation whose GPU device is lost or whose allocation is refused with a message saying to try again with a smaller image size or fewer steps.

#### Scenario: A lost GPU device fails the generation with a message

- **GIVEN** a generation in progress
- **WHEN** the GPU device is lost
- **THEN** the page shows a message saying to try again with a smaller image size or fewer steps

### Requirement: The generation after a GPU failure creates its sessions again

The page SHALL create new sessions for the generation that follows one the GPU failed.

#### Scenario: The next generation creates its sessions again

- **GIVEN** a generation the GPU failed
- **WHEN** the user creates the next image
- **THEN** the next generation creates its sessions again

### Requirement: A prompt the text encoder cannot read is refused before any model runs

The pipeline SHALL refuse a prompt whose tokens, system prefix counted, are more than the text encoder reads, before the encoder, denoiser or decoder runs, and SHALL NOT cut its text short.

#### Scenario: A cold worker loads but runs nothing

- **GIVEN** a worker that has not loaded the model
- **WHEN** the user makes an image from a prompt over the limit
- **THEN** the model's sessions may load, but none of them runs

#### Scenario: A prompt one token over the limit is refused

- **GIVEN** a prompt whose tokens, prefix included, are one more than the encoder's limit
- **WHEN** the user makes an image from it
- **THEN** no text encoder, denoiser or decoder run
- **AND** the page shows "Your prompt is too long. Shorten it and try again."
- **AND** the prompt is still in the form

### Requirement: A negative prompt the text encoder cannot read is refused before any model runs

The pipeline SHALL refuse a negative prompt whose tokens, system prefix counted, are more than the text encoder reads, before the encoder, denoiser or decoder runs, and SHALL NOT cut its text short.

#### Scenario: A negative prompt one token over the limit is refused

- **GIVEN** a negative prompt whose tokens, prefix included, are one more than the encoder's limit
- **WHEN** the user makes an image from it
- **THEN** no text encoder, denoiser or decoder run
- **AND** the page shows "Your negative prompt is too long. Shorten it and try again."
- **AND** the negative prompt is still in the panel

### Requirement: A prompt of the token limit is generated whole

The pipeline SHALL generate an image from the whole of a prompt whose tokens, system prefix counted, are exactly the text encoder's limit.

#### Scenario: A prompt of the token limit is generated

- **GIVEN** a prompt whose tokens, prefix included, are exactly the encoder's limit
- **WHEN** the user makes an image from it
- **THEN** the image is generated from the whole prompt

### Requirement: The default negative prompt never trips the refusal

The studio's default negative prompt SHALL stay well under the text encoder's limit, so a generation with the defaults is refused only for a prompt the reader wrote.

#### Scenario: The default negative prompt is well under the limit

- **GIVEN** the studio's default negative prompt, with the system prefix counted
- **WHEN** the user makes an image with the defaults
- **THEN** the negative prompt is well under the encoder's limit

### Requirement: An image is made with the values the settings panel shows

An image SHALL be made with the size, seed, steps, negative prompt and guidance scale that the settings panel shows.

#### Scenario: An image is made with the panel's settings

- **GIVEN** the reader has chosen a size, a seed and a step count
- **WHEN** they create an image
- **THEN** the image is made with those values

#### Scenario: Creates use the panel's seed

- **GIVEN** a loaded model and a seed the panel holds
- **WHEN** the user creates two images from the same prompt
- **THEN** both generations carry that seed

### Requirement: A prompt becomes an image through the pipeline's four sessions

The page SHALL turn a prompt into an image on the device at the chosen size.

#### Scenario: A prompt becomes an image

- **GIVEN** a loaded model
- **WHEN** the user generates from a prompt
- **THEN** the text encoder runs on the prompt and on the negative prompt
- **AND** the denoiser runs twice at each step, once for the prompt and once for the negative prompt
- **AND** the decoder runs once
- **AND** an image of the chosen size is shown

### Requirement: Guidance applies to every step

The pipeline SHALL apply the guidance scale to every denoising step.

#### Scenario: Every step is guided

- **GIVEN** a generation of thirty steps at a guidance scale of 5
- **WHEN** it runs
- **THEN** every step blends the prompt's velocity with the negative prompt's at that scale

### Requirement: Generating sends no request that carries the prompt

The page SHALL send no request that carries the prompt while it generates an image.

#### Scenario: Generating sends no request

- **GIVEN** a loaded model
- **WHEN** the user generates from a prompt
- **THEN** no network request is made

### Requirement: Starting Picture

The studio SHALL make an image that starts from a picture the visitor gives, as close to it as they choose.

#### Scenario: an image is made from the visitor's picture

- **GIVEN** a visitor has added a picture and chosen how far to move from it
- **WHEN** they create an image
- **THEN** the image is drawn from that picture at the strength they chose, and a lower strength keeps more of the picture

### Requirement: The Picture Stays On The Device

The studio SHALL read a picture the visitor adds on their own device, and SHALL NOT upload it, store it or write it into a saved image.

#### Scenario: a picture is never sent or saved

- **GIVEN** a visitor has added a picture
- **WHEN** they create and save an image
- **THEN** the picture is not sent to any server and the saved PNG holds its strength, not the picture
