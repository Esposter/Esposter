## Purpose

Genshin's sky and clock. The game's own day, one in-game minute per real second, so a day passes in twenty-four minutes. A painted sky as the scene's background, with a gradient, a sun and moon, stars and stepped clouds, and every colour the world is lit by read off the sky at that minute, from a region's keyframes.

## Requirements

### Requirement: The day runs at one in-game minute per real second

The world's clock SHALL run at one in-game minute per real second, so that a full day passes in twenty-four real minutes.

#### Scenario: A real minute passes an in-game hour

- **GIVEN** the world's clock is running
- **WHEN** one real minute passes
- **THEN** one in-game hour has passed

#### Scenario: A region opens at its reference hour

- **GIVEN** the world is opened in a region with a reference hour
- **WHEN** the world first shows
- **THEN** the clock reads that region's reference hour

### Requirement: The sun rises in the east at dawn and sets in the west at dusk

The sun SHALL rise in the east, well north of due east, at about six in the morning, stand highest at noon and set in the west, a little south of due west, at about six in the evening, on one path over every region, with the moon opposite it.

#### Scenario: The sun is north of due east at dawn

- **GIVEN** the clock reads six in the morning
- **WHEN** the sun is shown
- **THEN** the sun is at the eastern horizon, well north of due east

#### Scenario: The sun is highest at noon

- **GIVEN** the clock reads noon
- **WHEN** the sun is shown
- **THEN** the sun stands at its highest point in the sky

#### Scenario: The noon sun stands at its path's heading

- **GIVEN** the clock reads noon
- **WHEN** the sun is shown
- **THEN** it stands in the north, a little west of it

#### Scenario: The moon lights the world from six in the evening to six in the morning

- **GIVEN** the clock reads between six in the evening and six in the morning
- **WHEN** the world is lit
- **THEN** the light comes from the moon

### Requirement: The light stands no lower than the game's

The world's light SHALL stop sinking a dozen degrees above the horizon, while the sun or the moon it comes from goes on down.

#### Scenario: The light stands no lower than its least height while its body sets

- **GIVEN** the sun is about to set
- **WHEN** the world is lit
- **THEN** the light stands at its least height
- **AND** the sun stands lower

### Requirement: A sky lights the air round its moon

A region whose night has a glow round its moon SHALL show it as wide and as bright as the region's sky sets it, and one that has none SHALL show none.

#### Scenario: A sky with no glow round its moon blends into one that has it

- **GIVEN** an hour whose sky has no glow, before one whose sky has it
- **WHEN** the clock stands halfway between them
- **THEN** half the glow is shown

### Requirement: The light passes from the sun to the moon without a visible swap

The world's light SHALL pass from the sun to the moon at dawn and dusk without a visible jump.

#### Scenario: The light hands over at dawn without a jump

- **GIVEN** the clock passes six in the morning
- **WHEN** the light changes from the moon to the sun
- **THEN** the change in the world's lighting is not visible as a jump

### Requirement: The day's colours blend smoothly between a region's keyframes

The day's colours SHALL blend smoothly between a region's keyframes and SHALL wrap through midnight, while a set hour SHALL jump rather than sweep.

#### Scenario: Colours blend between two keyframes

- **GIVEN** the clock lies between two of a region's keyframes
- **WHEN** the sky is shown
- **THEN** its colours are blended between those two keyframes

#### Scenario: Colours wrap through midnight

- **GIVEN** the clock lies between the last keyframe of the day and the first
- **WHEN** the sky is shown
- **THEN** its colours blend across midnight

#### Scenario: A set hour jumps the sky

- **GIVEN** the clock is set to a new hour
- **WHEN** the sky is next shown
- **THEN** the sky jumps to that hour without a sweep

### Requirement: Each region shows its own sky

Each region with a sky of its own SHALL show it, and crossing into another region SHALL blend its sky, haze and clouds in rather than cut to them.

#### Scenario: Crossing into another region blends its haze in

- **GIVEN** the player stands in one region
- **WHEN** the player crosses into a region with another haze
- **THEN** the haze passes from the first region's to the second's over the time a weather takes to change

### Requirement: A city lit by a profile of its own is shown in it

A city the game lights by a profile of its own SHALL be shown in that light while the camera is inside it, and the light SHALL blend in and out as the camera crosses its edge.

#### Scenario: The city's own light blends in at its edge

- **GIVEN** a city the game lights by a profile of its own
- **WHEN** the camera enters the city
- **THEN** the light and the shade pass from the region's to the city's over the time a weather takes to change

#### Scenario: The city's own grade blends in at its edge

- **GIVEN** a city the game shows through a grading table of its own
- **WHEN** the camera enters the city
- **THEN** the frame's colours pass from the region's grade to the city's over the time a weather takes to change

#### Scenario: A grade that arrives after its sky is drawn is taken at once

- **GIVEN** the camera stands in a city whose grade is still being fetched
- **WHEN** the grade arrives
- **THEN** the frame is shown through it at once

#### Scenario: Blends a haze of its own out of the horizon's colour

- **GIVEN** an hour hazed in a colour of its own after one hazed in its horizon's
- **WHEN** the clock stands halfway between them
- **THEN** the haze is halfway between the two colours

### Requirement: Outlines and rims dim with the light

The outlines and the rims of the open world SHALL dim with the light that falls on open ground, and SHALL be drawn at their full colour at noon.

#### Scenario: An outline fades into a dark night

- **GIVEN** a region whose night lets little light fall
- **WHEN** an object is shown at midnight
- **THEN** its outline is dimmed as the ground beside it is

### Requirement: A region's cloud banks stand along its horizon

A region whose sky has cloud banks SHALL show them as soft painted clouds along the horizon, behind all land, at the same distance from the eye wherever it goes. A region whose sky has none SHALL show none.

#### Scenario: Cloud banks keep their distance from the eye

- **GIVEN** a region whose sky has cloud banks
- **WHEN** the camera moves across it
- **THEN** the banks stand as far from the eye as before

#### Scenario: A sky without cloud banks shows none

- **GIVEN** a region whose sky has no cloud banks
- **WHEN** its horizon is seen
- **THEN** no painted cloud stands along it

### Requirement: A region's clouds shade its ground

A region whose clouds shade its ground SHALL keep the sun's and the moon's light off that share of it, in banks with soft edges that stay where they lie however the player moves. A region whose clouds shade none SHALL leave all its open ground in the light.

#### Scenario: Ground under a bank takes no moonlight

- **GIVEN** a region whose clouds shade its ground
- **WHEN** the moon is up
- **THEN** the ground under a bank is lit by the sky alone
- **AND** the ground between the banks is lit by the moon

#### Scenario: The banks stay where they lie

- **GIVEN** a region whose clouds shade its ground
- **WHEN** the player travels across it
- **THEN** the same ground stands in shade as before

### Requirement: The sky shows a gradient, sun, moon, stars and stepped clouds

The sky SHALL show a gradient, a sun and a moon, stars and stepped clouds in the region's colours, and the clouds SHALL have hard edges and stepped shading.

#### Scenario: Stars brighten at night

- **GIVEN** the clock reads midnight
- **WHEN** the sky is shown
- **THEN** the stars are bright

#### Scenario: Clouds have hard edges and stepped shade

- **GIVEN** a cloud layer is shown
- **WHEN** the clouds are seen
- **THEN** their edges are hard
- **AND** their shade steps in bands rather than falling off smoothly

#### Scenario: Clouds fade toward the horizon

- **GIVEN** clouds lie low toward the horizon
- **WHEN** the sky is shown
- **THEN** the clouds fade out near the horizon

### Requirement: Every colour the world is lit by is read from the sky at the current minute

Every colour the world is lit by SHALL be read from the sky at the current minute, so that the lighting, the fog and the rim shift with the sky as the clock moves.

#### Scenario: The world's lighting shifts as the clock moves

- **GIVEN** the clock moves from one minute to the next
- **WHEN** the world is shown
- **THEN** the light, the fog and the rim on surfaces shift to the sky's colours at the new minute

## Open

- [ ] **A region opens at its reference hour** — no source yet: the in-game hours of the reference screenshots were not read here, and no file under `packages/genshin-world/src` or `packages/genshin-engine/src` names a reference hour.
- [ ] **The light passes from the sun to the moon at dawn and dusk without a visible jump** — no source yet: no dawn or dusk handover frame was compared; the time clip's stills under `{data-root}/genshin-parity/frames/yt-a4_J84iMqR0-time/` have not been read for it.
- [ ] **The sky shows a gradient, sun, moon, stars and stepped clouds in the region's colours** — no source yet: no in-world frame was compared for these elements; a still of the sky at midnight and at noon would settle them.
