# architecture/explicit-package-imports Specification

## Purpose

A Vue package's source stands alone: it imports every Vue and Pinia name it uses, so any resolver reads it through its source export with no build plugin, and only the app auto-imports.

## Requirements

### Requirement: A Vue package's source imports the names it uses

A Vue package SHALL import every Vue and Pinia name its source uses, so that its source loads under any resolver with no build plugin.

#### Scenario: A package's source stands alone

- **GIVEN** a Vue package's source file that uses `ref`
- **WHEN** a consumer reads the package through its source export with no auto-import plugin
- **THEN** the file imports `ref` from `vue`
- **AND** the package's typecheck passes with no ambient declaration of it
