# image-studio/models Specification

## Purpose

Brings the image model to the visitor's device once, only after they press its Download button beside what it costs.

## Requirements

### Requirement: A browser without WebGPU downloads nothing

The page SHALL tell a browser without a usable WebGPU adapter that Image Studio needs one, and offer no download.

#### Scenario: A browser without WebGPU sees the unsupported notice

- **GIVEN** a browser with no WebGPU adapter
- **WHEN** the page opens
- **THEN** the page shows the unsupported notice naming the browsers that run it
- **AND** no download button is shown

### Requirement: A model downloads only after the user presses its Download button

The page SHALL start a model's download only when the user presses its Download button, which sits beside the model's download size, the free space, a time estimate and the model's licence.

#### Scenario: Opening the page downloads no model

- **GIVEN** a browser with WebGPU and no model held
- **WHEN** the page opens
- **THEN** no model file is requested
- **AND** the setup card's Download button names the size

#### Scenario: The setup card states the download's cost

- **WHEN** the page shows the setup card
- **THEN** the card states the model's download size, the free space, a time estimate
- **AND** the page header names the model and its Apache-2.0 licence
- **AND** no model file is requested until the user presses Download

#### Scenario: A browser that does not say its free space still lets the user download

- **GIVEN** a browser that reports no free space, or only the ceiling it reports to every site
- **WHEN** the setup card is shown
- **THEN** the card says the free space is unknown
- **AND** its Download button is enabled

#### Scenario: A device without room for the model cannot download

- **GIVEN** a device whose free space is smaller than the model
- **WHEN** the setup card is shown
- **THEN** its Download button is disabled
- **AND** the card states how much space is missing

### Requirement: A download shows the bytes held, the total and the time left

The page SHALL show a download's bytes held, its total and its time left while the download runs.

#### Scenario: A download shows its progress

- **GIVEN** the user pressed a model's Download button
- **WHEN** a file of the model finishes
- **THEN** the progress bar shows the bytes held out of the total and the time left

### Requirement: A download can be cancelled

The page SHALL stop a download when the user cancels it.

#### Scenario: Cancelling a download stops it

- **GIVEN** a download in progress
- **WHEN** the user cancels it
- **THEN** no further model file is requested
- **AND** the model's download button shows the size still to download

### Requirement: A model that fails to load can be tried again

The page SHALL load a held model again, without downloading it, when the user asks to try again after its load fails.

#### Scenario: A model that fails to load can be tried again

- **GIVEN** a model held on the device whose load fails
- **WHEN** the user asks to try again
- **THEN** the model is loaded again without downloading it

### Requirement: A held model loads without a download

The page SHALL load a model whose files are all held on the device without requesting any of them.

#### Scenario: A second visit loads the model without downloading it

- **GIVEN** a model whose files are all held
- **WHEN** the page opens
- **THEN** the model loads with no model file requested

### Requirement: A download names the files the browser does not keep

The page SHALL state how many of the model's files are missing when the browser does not keep a file of a download, and SHALL NOT load the model while any file is missing.

#### Scenario: A file the browser does not keep fails the download with the count

- **GIVEN** a download whose cache does not hold one of the model's files once the download ends
- **WHEN** the download ends
- **THEN** the page states how many of the model's files are missing
- **AND** the model is not loaded

### Requirement: An interrupted download fetches only the missing files

The page SHALL request only the files of a model that it does not hold when the user presses its Download button.

#### Scenario: An interrupted download fetches only the files it is missing

- **GIVEN** a model with some of its files held
- **WHEN** the user presses its Download button
- **THEN** only the files not held are requested

### Requirement: The page refuses a partial runtime

The page SHALL NOT load the runtime's wasm from a lock that names fewer parts than the runtime is cut into, and SHALL treat the model as not ready instead.

#### Scenario: The page refuses a partial runtime

- **GIVEN** the committed lock names only the first of the runtime's wasm parts
- **WHEN** the page reads the model's session files
- **THEN** the page reports no session files
- **AND** no part of the runtime is joined

### Requirement: Anime Model

The studio SHALL make its images with a model trained on anime pictures and their tags.

#### Scenario: an image is made by the anime model

- **GIVEN** a visitor who has loaded the studio's model
- **WHEN** they create an image from anime tags
- **THEN** the anime model draws it
