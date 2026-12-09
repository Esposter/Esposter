# image-studio/saved-image Specification

## Purpose

Writes the settings an image was made with into the PNG the visitor saves, so the file says what made it.

## Requirements

### Requirement: A saved image carries its settings

A saved image SHALL carry its prompt, negative prompt, seed, size, steps, model, sampler, guidance and the hash of the lock that names the model's files in the file.

#### Scenario: A saved image carries its settings

- **GIVEN** an image generated at the detailed size in thirty steps
- **WHEN** the user saves it
- **THEN** the PNG's text chunks hold the prompt, the negative prompt, the seed, the size of 1024, the steps of 30, the model, the sampler, the guidance and the lock's hash
