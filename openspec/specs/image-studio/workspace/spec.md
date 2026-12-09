# image-studio/workspace Specification

## Purpose

Lays out the studio page once the model is ready: the image and its composer in the middle, and the generation settings in a panel beside them.

## Requirements

### Requirement: The studio fills the width of its parent

Once the model is ready, the page SHALL use the full width of its parent.

#### Scenario: The page fills a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the page is as wide as its parent

### Requirement: The middle column holds the image alone

The middle column SHALL hold the image alone, as a square as large as the space the prompt composer leaves allows.

#### Scenario: The image is as large as the space the composer leaves

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the image is a square as large as the space the composer leaves allows

### Requirement: The composer stays beneath the image

The prompt composer SHALL sit pinned beneath the image and always in view.

#### Scenario: The image, the composer and every control fit a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the image, the composer and every control fit the window without a scrollbar

### Requirement: The image's actions sit on its corner

The image's Save PNG and reuse-seed actions SHALL sit on its corner.

#### Scenario: Save and reuse sit on the image's corner

- **GIVEN** a generated image on the canvas
- **WHEN** the page shows it
- **THEN** Save PNG and Reuse this image's seed sit on its top-right corner

### Requirement: The generation settings sit in a panel beside the image

The generation settings SHALL sit in a panel to the right of the image.

#### Scenario: The settings sit in a panel beside the image on a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the settings show to the right of the image

### Requirement: The settings panel shows the model's details

The settings panel SHALL show the model's name, its download size, its licence links and the graphics memory each image size needs.

#### Scenario: The panel states the model's details

- **GIVEN** a loaded model
- **WHEN** the settings panel is open
- **THEN** it shows the model's name, its download size, its licence links and the graphics memory each size needs

### Requirement: The settings panel offers the image size, the seed and the steps

The settings panel SHALL offer the image size, the seed and the step count.

#### Scenario: The panel offers the main settings

- **GIVEN** a loaded model
- **WHEN** the settings panel is open
- **THEN** it offers the image size, the seed and the step count

### Requirement: Advanced holds the negative prompt and the guidance scale

The settings panel SHALL offer the negative prompt and the guidance scale under Advanced.

#### Scenario: Advanced shows the negative prompt and the guidance scale

- **GIVEN** the settings panel is open
- **WHEN** the reader opens Advanced
- **THEN** the negative prompt and the guidance scale are shown

### Requirement: The seed's dice draws a new seed

The seed's dice SHALL replace the panel's seed with a different one.

#### Scenario: A new random seed replaces the panel's seed

- **GIVEN** the panel holds a seed
- **WHEN** the reader presses the dice inside the seed field
- **THEN** the panel holds a different seed, and the next image is made with it

### Requirement: A narrow window opens the settings from a button

A narrow window SHALL open the generation settings from a button.

#### Scenario: A narrow window opens the settings from a button

- **GIVEN** a narrow window
- **WHEN** the reader presses the settings button
- **THEN** the panel opens

### Requirement: Create waits for a valid prompt and settings

The composer's Create button SHALL stay disabled while the prompt is blank or a setting is out of range or cleared.

#### Scenario: A cleared setting holds Create

- **GIVEN** the reader has cleared the seed field
- **WHEN** the reader looks at Create
- **THEN** Create is disabled, since a cleared value is refused rather than filled with its default

### Requirement: The example prompts show only while the composer is empty

The example prompts SHALL show only while the prompt is empty and no image is being made.

#### Scenario: The examples show for an empty composer

- **GIVEN** an empty prompt and no image being made
- **WHEN** the studio is shown
- **THEN** the example prompts are shown beneath the composer

#### Scenario: The examples are hidden while an image is made

- **GIVEN** an image is being made
- **WHEN** the studio is shown
- **THEN** the example prompts are hidden

### Requirement: The window does not scroll

The window SHALL NOT scroll at any window size.

#### Scenario: The window stays still at any size

- **GIVEN** a window of any size with the studio open
- **WHEN** the reader scrolls
- **THEN** the window does not scroll

### Requirement: A narrow window scrolls the studio's own region

A narrow window SHALL scroll the studio inside its own region, so Create stays above the bottom bar.

#### Scenario: Create stays reachable on a narrow window

- **GIVEN** a narrow window with the example prompts wrapped beneath the composer
- **WHEN** the reader scrolls the studio
- **THEN** the studio's region scrolls
- **AND** Create ends above the bottom bar
