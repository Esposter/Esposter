## ADDED Requirements

### Requirement: Starting Picture

The studio SHALL make an image that starts from a picture the visitor gives, as close to it as they choose.

#### Scenario: an image is made from the visitor's picture

- **GIVEN** a visitor has added a picture and chosen how far to move from it
- **WHEN** they create an image
- **THEN** the image keeps as much of the picture as they chose

### Requirement: Repainted Area

The studio SHALL draw again only the area of a picture the visitor marks.

#### Scenario: only the marked area is drawn again

- **GIVEN** a picture with an area marked
- **WHEN** the visitor creates an image
- **THEN** the picture outside the area is unchanged
