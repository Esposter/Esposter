# genshin/interface-art Specification

## Purpose

The marks, icons and ornaments the recreation's screens draw are traced from the game's own stills and exports, and a picture the game holds is never shipped, so the place it fills draws a stand-in instead.

## Requirements

### Requirement: No picture the game draws is shipped

The app SHALL NOT ship any picture the game draws, such as a portrait, a card face, a banner or a hall picture, and a stand-in fills the place of each such picture.

#### Scenario: A screen with a portrait holds a stand-in

- **GIVEN** a screen whose layout places a character portrait
- **WHEN** the screen is shown
- **THEN** a stand-in fills the portrait's place
- **AND** the deployed files hold no image of that portrait

### Requirement: Marks and icons are drawn as traced shapes

Each mark, icon and ornament the app takes from the game SHALL be drawn as a shape traced from the game's own mark, never an image of it. One not yet traced is a plain shape.

#### Scenario: A mark is a vector in the screen

- **GIVEN** a screen that draws a mark traced from the game
- **WHEN** the screen is shown
- **THEN** the mark is drawn as a vector shape
- **AND** no raster copy of the game's mark is loaded for it

#### Scenario: A traced mark replaces its flat stand-in on the achievement screen

- **GIVEN** the achievement screen draws a flat placeholder where a game mark stands
- **WHEN** the screen is shown
- **THEN** the traced mark is drawn in the placeholder's place
- **AND** no flat placeholder is drawn for it

### Requirement: A picture's colour is measured from its art

A picture's measured colour SHALL be the mean of its art's visible texels under its material's tint, so that a stand-in drawn in it reads in the game's tone.

#### Scenario: A card plate takes its art's measured colour

- **GIVEN** a card's exported art and its material's main colour
- **WHEN** its colour is measured
- **THEN** it is the mean of the visible texels under that tint
- **AND** a transparent texel counts for nothing

### Requirement: An item tile shows its icon when one is given

An item tile SHALL show the item's traced icon in its art place when one is given, and its rarity face alone when none is given.

#### Scenario: An item with an icon shows it on its tile

- **GIVEN** a reward list whose item has a traced icon
- **WHEN** the list is shown
- **THEN** the icon is drawn on the item's tile
- **AND** the count is drawn over the tile's strip

#### Scenario: An item without an icon shows its rarity face

- **GIVEN** a reward list whose item has no traced icon
- **WHEN** the list is shown
- **THEN** the tile shows its rarity face and its count

### Requirement: A missing piece is named on its screen's roadmap item

Each piece of the game's art a screen draws as a stand-in SHALL be named as an Asset line on the roadmap item that holds that screen, with its source.

#### Scenario: A stand-in has a roadmap line

- **GIVEN** a screen draws a stand-in for a picture
- **WHEN** the roadmap is read
- **THEN** the roadmap item holding the screen names the picture as an Asset line
- **AND** that line names the picture's source
