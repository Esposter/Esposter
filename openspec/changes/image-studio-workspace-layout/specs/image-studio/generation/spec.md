## ADDED Requirements

### Requirement: Studio Fills The Page

Once the model is ready, the page SHALL use the full width of its parent, with the image in the main column and the prompt beside the button that creates it.

#### Scenario: the page fills a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the page is as wide as its parent

### Requirement: Settings Panel

The generation settings SHALL sit in a panel to the right of the image, apart from the prompt.

#### Scenario: the settings sit in a panel beside the image on a wide window

- **GIVEN** a wide window and a loaded model
- **WHEN** the Image Studio page opens
- **THEN** the settings show to the right of the image

#### Scenario: a narrow window opens the settings from a button

- **GIVEN** a narrow window
- **WHEN** the reader presses the settings button
- **THEN** the panel opens

### Requirement: Chosen Settings

The panel SHALL offer the image size, the seed and the step count, and an image SHALL be made with the values shown.

#### Scenario: an image is made with the panel's settings

- **GIVEN** the reader has chosen a size, a seed and a step count
- **WHEN** they create an image
- **THEN** the image is made with those values
