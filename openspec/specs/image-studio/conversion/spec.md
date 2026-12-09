# image-studio/conversion Specification

## Purpose

Makes the image model's published build from the official release, measured against the reference before anything is staged.

## Requirements

### Requirement: A conversion reads only a snapshot under a permitted licence

The converter SHALL stop before any weight is read when the snapshot's declared licence is not one it permits, or when a file it needs is missing.

#### Scenario: A snapshot under another licence is refused before any weight is read

- **GIVEN** a snapshot whose README declares a licence other than Apache-2.0 or MIT
- **WHEN** the converter runs on it
- **THEN** it stops before any weight is read

### Requirement: The published build is the smaller build within the difference bar

The converter SHALL name the smaller of its quantized builds whose largest difference from the reference is under the bar, and SHALL stage only that build.

#### Scenario: The smaller build within the bar is staged

- **GIVEN** an int4 build and an int8 build, each measured against the reference on fixed prompts and seeds
- **WHEN** the converter names its build
- **THEN** it names the smaller build whose largest difference is under the bar
- **AND** it stages only that build

### Requirement: A conversion keeps its exports until it stages a build

The converter SHALL keep its exports and builds when a run stops or names no build, so the next run resumes from them, and SHALL delete them once it stages a build.

#### Scenario: A run that names no build keeps its exports

- **GIVEN** a run that stops, or that measures no build under the bar
- **WHEN** the run ends
- **THEN** its exports and builds are kept for the next run to resume from

### Requirement: Every exported weight file fits the hosted object cap

The export SHALL write every weight file under the hosted object cap, splitting a weight that is over it along its output channels.

#### Scenario: A weight over the cap is split along its output channels

- **GIVEN** a weight whose quantized form is over the hosted object cap
- **WHEN** the export writes it
- **THEN** the weight is split along its output channels
- **AND** each file it writes is under the cap
