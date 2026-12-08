## ADDED Requirements

### Requirement: The Image Studio page fills its width

The page SHALL use the full width of its parent, as a page holding a form, controls and a generated image does, and SHALL NOT cap its content at a centred column unless the owner has recorded that exception in this specification.

#### Scenario: The page fills a wide window

- **GIVEN** the window is 1280 pixels wide
- **WHEN** the Image Studio page opens
- **THEN** the page's root element is as wide as its parent
- **AND** the page's root element carries no `max-width`
