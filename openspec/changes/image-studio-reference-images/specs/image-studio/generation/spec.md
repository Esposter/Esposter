## ADDED Requirements

### Requirement: Starting Picture

The studio SHALL make an image that starts from a picture the visitor gives, as close to it as they choose.

#### Scenario: an image is made from the visitor's picture

- **GIVEN** a visitor has added a picture and chosen how far to move from it
- **WHEN** they create an image
- **THEN** the image is drawn from that picture at the strength they chose, and a lower strength keeps more of the picture
