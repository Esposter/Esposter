## Purpose

The lights the game stands through a region, each where the game places it and lighting whatever stands round it: a street's lamps, a porch, a palace's walls. Snezhnaya is the first region that has any.

## Requirements

### Requirement: Every light stands where the game stands it

A region with a lamps record SHALL hold a lamp for each light the game's own layers stand in it at its best setting, in that light's colour, reach, cone and edges. It SHALL hold none for a light that is switched off, or for a festival's.

#### Scenario: a light stands where its layer hangs it, in its own colour, cone, shadow and edges

- **GIVEN** a layer of the game's that hangs a light with a shadow from its root
- **WHEN** the region's lamps are read
- **THEN** one lamp stands at that place with the light's colour, cone, shadow and edges

#### Scenario: a light switched off, and a layer of a festival's or a low setting's, give no lamp

- **GIVEN** a light that is off, a festival's layer and a low setting's layer
- **WHEN** the region's lamps are read
- **THEN** none of them gives a lamp

### Requirement: A lamp lights only what its light reaches

A surface SHALL be lit by the lamps whose reach and cone touch the space it stands in, and by no other.

#### Scenario: a lamp is listed by the cubes its light touches and no others

- **GIVEN** two lamps far apart
- **WHEN** the lamps of each part of the space between them are listed
- **THEN** each lamp is listed where it stands and neither between them

#### Scenario: a cube behind a lamp's cone is not lit

- **GIVEN** a lamp that shines down a cone
- **WHEN** a place behind it, within its reach, is asked for
- **THEN** the lamp does not light it

### Requirement: A lamp's light stops at what stands in its way

A lamp the game gives a shadow SHALL leave dark whatever stands behind a part of the region's buildings from where the lamp hangs. The glass of a lantern or a window SHALL let the light through.

#### Scenario: a wall between a lamp and a place leaves it dark

- **GIVEN** a lamp with a shadow, and a wall across half of its light
- **WHEN** the lamp's shadow is drawn
- **THEN** its light stops at the wall on that half and goes its whole reach on the other

### Requirement: A lamp shines by the hour and by the eye's distance

A lamp SHALL shine as strongly as the game sets for the hour of the day and for how far the camera stands from it, and one with neither SHALL shine alike at every hour and from anywhere.

#### Scenario: a lamp's light is its colour at its hour and its distance from the eye

- **GIVEN** a lamp half as strong at this hour and half as strong from this far
- **WHEN** its light is written
- **THEN** it is a quarter of its colour

#### Scenario: a lamp with no keys shines whole

- **GIVEN** a lamp with neither hours nor distances
- **WHEN** its strength is read
- **THEN** it is whole

### Requirement: A lamp fades as the game fades it

A lamp SHALL fade over its reach by the table the game gives it, where it gives one, and by the plain falloff otherwise.

#### Scenario: lamps that fade alike share one falloff, and a plain lamp takes the first

- **GIVEN** two lamps with one table between them and a third with none
- **WHEN** their falloffs are listed
- **THEN** the two share one and the third takes the plain one

### Requirement: A light thrown through a picture keeps the picture's shape and colour

A light the game throws through a picture SHALL be drawn as the plain cone and colour nearest that picture's light, and the picture itself SHALL NOT ship.

#### Scenario: a cone thrown through a plain colour keeps its shape and takes the colour

- **GIVEN** a cone of light and a picture of one colour
- **WHEN** the light is read
- **THEN** its cone is unchanged and its light is that colour

#### Scenario: a picture dark past half way narrows its cone

- **GIVEN** a cone of light and a picture that is dark toward its rim
- **WHEN** the light is read
- **THEN** its cone is narrower
