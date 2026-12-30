## Purpose

A region drawn from the game's own placements: its buildings, streets, viaducts, lamps, furnishings, trees, rocks and cliffs, each as simple lofted shapes fitted to the game's own part and standing at every place the game stands it. Snezhnaya is the first region drawn this way.

## Requirements

### Requirement: The worker accepts only supported region records

The worker SHALL select the builder for ground cuts or lofts before reading the record.

#### Scenario: An unknown name reaches the worker

- **WHEN** a message names an unsupported record, including an inherited property name
- **THEN** the worker reports an error without fetching data or posting a result

### Requirement: Every part stands where the game places it

A region with a lofts record SHALL draw each of its parts at every place the game places that part, at the game's position, turn and scale.

#### Scenario: Every place of a part stands on the one shape

- **GIVEN** a part the game places twice
- **WHEN** the region is drawn
- **THEN** the same shape stands at both places

#### Scenario: A place whose part is missing is an error

- **GIVEN** a record that places a part it holds no shape for
- **WHEN** the record is read
- **THEN** the region fails to load rather than leaving the part out

### Requirement: An opening in a part stays open

A shape SHALL draw only the faces that lie on the game's part, so a doorway or an arch in the part is one the player can walk through.

#### Scenario: The opening of an arch is left open

- **GIVEN** a wall with an arch through it
- **WHEN** its shape is fitted
- **THEN** no face stands in the arch
- **AND** the wall over the arch is drawn

### Requirement: The player and the camera meet the parts

The body and the camera SHALL be stopped by a drawn part as they are by a landmark, wherever the part is turned, scaled or mirrored.

#### Scenario: A body beside a turned part is pushed clear of it

- **GIVEN** a part turned a quarter about the upright
- **WHEN** the body overlaps it
- **THEN** the body is pushed out of the part where it stands

### Requirement: A fitted sheet has no holes

A mesh drawn as lofts SHALL be covered by them, so nothing falls or shows through a ledge or a cliff.

#### Scenario: A triangle beside a point leaves a hole there, however near it is

- **GIVEN** a roof whose ribs stand a hand's breadth from its panels
- **WHEN** the panels no loft shows are looked for
- **THEN** a panel only its ribs are near counts as a hole, and is fitted again

#### Scenario: A triangle that faces away leaves a hole

- **GIVEN** a sheet whose back is drawn and whose front is not
- **WHEN** the faces no loft shows are looked for
- **THEN** the front counts as a hole, and is fitted again

#### Scenario: Leaves no hole in a rolling sheet, which one loft lies on only here and there

- **GIVEN** a sheet of ground that rises and falls
- **WHEN** it is fitted as lofts
- **THEN** no point of it stands clear of every loft

### Requirement: A tree's leaves are walked through

A tree's leaves SHALL be drawn as a crown over its trunk, and SHALL stop neither the body nor the camera.

#### Scenario: Lets a capsule through a passable copy

- **GIVEN** a tree's crown standing where the body is
- **WHEN** the body moves through it
- **THEN** the body is not pushed out

### Requirement: Parts are drawn only while their region is in reach

A region's parts SHALL be drawn and collided with while the region is in reach, and SHALL be neither once it is out of reach.

#### Scenario: A region gone out of reach is no longer drawn or met

- **GIVEN** a region whose parts are drawn
- **WHEN** it goes out of reach
- **THEN** its parts are gone from the scene
- **AND** nothing of them stops the body or the camera

### Requirement: A sheet of ice shows its snow where the game's does

A flat sheet of ice SHALL show bare ice and snow where the game's own map of it does, and SHALL have no gap between them.

#### Scenario: is bare ice where its own map holds no alpha, and snow in the map's colour where it does

- **GIVEN** a sheet of sea ice with a map of its own
- **WHEN** its paint is read where the map's alpha is empty and where it is full
- **THEN** it is the ice's top where it is empty, and snow where it is full

#### Scenario: draws a sheet's two paints apart, and leaves no gap between them

- **GIVEN** a sheet that is part snow and part ice
- **WHEN** its lofts are fitted
- **THEN** each loft is in one of the two paints
- **AND** together they cover the sheet

#### Scenario: ends where its mesh does

- **GIVEN** a sheet whose edge runs slantwise
- **WHEN** its lofts are fitted
- **THEN** none is drawn past the cells its edge crosses

### Requirement: A region arrives without a pause

A region's parts SHALL be read and built while the world goes on being drawn, and SHALL appear over the frames that follow.

#### Scenario: hands over what its worker built of the region's record, and ends the worker

- **GIVEN** a region that comes within reach
- **WHEN** its worker answers with its parts
- **THEN** the parts are the region's
- **AND** the worker holds nothing more

#### Scenario: fails with its worker's own error, and ends the worker

- **GIVEN** a region whose record cannot be read or fails its check
- **WHEN** its worker raises that
- **THEN** the region's read fails with the worker's reason

#### Scenario: a region that arrives in a world already shown is drawn a mesh at a time over the frames that follow

- **GIVEN** a world already shown
- **WHEN** a region's parts are handed over
- **THEN** the frames that follow each draw more of them until every one is drawn
- **AND** each part casts its shadow from the frame it is drawn

### Requirement: A part wears the game's own surface

A part SHALL be drawn in the colours the game's material paints it, with the snow the game lays over it on the faces that look up.

#### Scenario: A layered material shows its own surface under its snow

- **GIVEN** a wall whose material lays snow over its own texture
- **WHEN** its colour is read where no snow is painted
- **THEN** it is the wall's own colour
- **AND** a face painted for snow is the snow's

#### Scenario: lays the snow of a prop's third layer by the third layer's own names

- **GIVEN** a prop whose material lays snow as the third of its layers
- **WHEN** its colour is read where its vertices are painted for that snow
- **THEN** it is the snow's under the third layer's tint
- **AND** it is the prop's own colour elsewhere

#### Scenario: draws a stone with no ramp in its own texture under its uncovered tint, and none of the ramp's colours

- **GIVEN** a stone whose material leaves the shader's three-colour ramp off
- **WHEN** its colour is read where no snow lies
- **THEN** it is its own texture's colour under its tint
- **AND** the three colours of the ramp show nowhere on it

#### Scenario: tints a stone toward the ground as far as its cover goes, before any snow shows on it

- **GIVEN** a stone that takes the ground's tint, at a place its cover only begins to reach
- **WHEN** its colour is read there
- **THEN** it has passed part of the way to the ground's colour

#### Scenario: draws the sides in their tint as far as their detail is light, over the tint that lies under them

- **GIVEN** a cracked ice whose sides hold a tint of their own and one under it
- **WHEN** its colour is read on a side
- **THEN** it is the tint under it with as much of the side's own as its detail is light

#### Scenario: draws the top where the vertices are painted for it, and nowhere on ice that is sides alone

- **GIVEN** a cracked ice whose vertices are painted for its top
- **WHEN** its colour is read there
- **THEN** it is the top's colour
- **AND** it is the side's on ice whose material draws sides alone

#### Scenario: lets light through where the ice's shape is thin

- **GIVEN** a cracked ice whose shape is thin at a place
- **WHEN** its colour is read there
- **THEN** the light the ice lets through is added to its side's colour

#### Scenario: shows its body over its first texture, and its ends in a colour of their own

- **GIVEN** a mirror tree whose vertices say how far a point is its body and how far its ends
- **WHEN** its light is read at each
- **THEN** it is the first texture's where neither is painted, the body's on its body and the ends' at its ends

#### Scenario: is lit for the share its material names, and gives off the rest with its rim's light

- **GIVEN** a mirror tree whose material is lit for half of what it shows
- **WHEN** its paint and its light are read
- **THEN** half of its colour is its paint and half its own light
- **AND** its rim's light is added toward its edges

#### Scenario: is as dim as it is seen through

- **GIVEN** a mirror tree whose texture covers nothing at a place
- **WHEN** its light is read there
- **THEN** it gives off none

#### Scenario: holds the colour it has from afar where its material changes it as the player nears

- **GIVEN** a mirror tree whose body changes colour as the player nears
- **WHEN** its light is read
- **THEN** it is the colour the tree holds from afar

### Requirement: Windows and lamps are lit at night

A part's windows and lamps SHALL give off light at night and none of it by day, a lamp's tinted by its own paint.

#### Scenario: a lamp's light is tinted by its own paint and shows only as its vertices are painted for it

- **GIVEN** a lamp whose material takes half its paint into its light
- **WHEN** its light is read where its vertices are painted for half of it
- **THEN** it is half the light, tinted half the way to the paint

### Requirement: A crystal shines at every hour

A crystal the game draws with a light of its own SHALL give off that light by day and by night, passing into its rim's glow toward the edges it is seen at, and no other surface of its part SHALL shine.

#### Scenario: Holds a crystal's shine on the lofts of its own faces alone

- **GIVEN** a part of which some faces are a crystal's
- **WHEN** it is fitted as lofts
- **THEN** the lofts of those faces hold its shine
- **AND** the others hold none

#### Scenario: Gives a crystal's edges its rim's glow, over the colour painted there

- **GIVEN** a crystal with a rim's glow
- **WHEN** the light it gives off is read
- **THEN** its edges glow in the rim's colour over the colour painted there

#### Scenario: Paints a crystal's arm from its colour at its foot to its colour at its tip

- **GIVEN** a part whose paint changes along its length
- **WHEN** it is fitted
- **THEN** its loft is drawn in the one colour at its foot, passing into the other at its head

#### Scenario: A cube brighter than its ice passes shows as much as the ice passes

- **GIVEN** a block of ice the game shows a cube map through, which passes only so much light
- **WHEN** the cube is brighter than that
- **THEN** the ice shows its paint in the light it passes and no more

#### Scenario: a block's ice glows from under its surface between its dark and its light, in no colour of its paint

- **GIVEN** a block of ice whose two layers lie under its surface
- **WHEN** the light it gives off is read
- **THEN** each layer glows between its dark and its light colour as its texture says

#### Scenario: a lamp's glass has a rim alone, untinted by its paint, where its vertices are painted for it

- **GIVEN** a lamp's glass whose rim is masked by its vertices
- **WHEN** the light it gives off is read
- **THEN** it has a rim's glow alone where they are painted for it
- **AND** it gives off nothing where they are not

### Requirement: A window shows the room behind it

A window SHALL show its room as bright as the room's own picture allows, and SHALL be lit by no light that does not come on with the night.

#### Scenario: Shows a window's room no brighter than its picture

- **GIVEN** a window whose material names a picture of its room
- **WHEN** the light it gives off is read
- **THEN** it is the room's tint and light over that picture's mean colour

#### Scenario: Gives a room no light that does not come on with the night

- **GIVEN** a room whose light does not follow the time of day
- **WHEN** the light its window gives off is read
- **THEN** only the room's tint shows
