## ADDED Requirements

### Requirement: Passes run in dependency order behind their gates

A pass SHALL not begin until every pass it depends on is within its gate, and a run that breaks this order SHALL be refused.

#### Scenario: A pass waits for the gates of the passes before it

- **GIVEN** the layout pass is outside its gate
- **WHEN** the light pass is started
- **THEN** the run is refused
- **AND** the run names the layout pass as the one still open

### Requirement: A pass is judged by its own measure and then frozen

Each pass SHALL be judged by its own measure in screen units rather than the frame's score, and a pass within its gate on every reference SHALL be frozen.

#### Scenario: A pass within its gate on every reference is frozen

- **GIVEN** a pass's measure is within the reference's noise on every reference
- **WHEN** the pass is closed
- **THEN** its result is held by a test
- **AND** later passes do not re-run it

#### Scenario: A later pass cannot move a frozen result

- **GIVEN** a pass is frozen
- **WHEN** a later pass changes its result
- **THEN** the run is refused and the frozen pass is named

### Requirement: A frame that stands off reopens the pass whose measure missed it

When the frame's perceptual score stands off, the pass whose measure missed the difference SHALL be named from the passes' report as the report last recorded it, without running any measure, and SHALL reopen.

#### Scenario: A frame that stands off reopens the missed pass

- **GIVEN** the passes' report holds a pass outside its gate
- **WHEN** the frame's perceptual score stands off on a reference
- **THEN** the first such pass in the passes' order is named as the pass that reopens
- **AND** no pass's measure is run to name it
- **AND** its measure is fixed before the pass runs again

### Requirement: Scattered content is matched by its statistics

Scattered content such as clouds SHALL be matched by its cover, size and colour spread rather than by a pixel score.

#### Scenario: A cloud brightness past its spread is not accepted

- **GIVEN** a cloud layer's brightness lies past its spread
- **WHEN** the cloud pass is closed
- **THEN** the layer is not accepted

### Requirement: The login scene glows its bright pixels as the game does

The login scene SHALL draw bloom on pixels brighter than the game's threshold, before the tone curve.

#### Scenario: Bright stone in the login scene glows

- **GIVEN** the login scene shows stone brighter than the threshold
- **WHEN** the frame is drawn
- **THEN** the bright stone glows past its edges

### Requirement: Bloom is judged where the light of each reference that draws it glows

The bloom SHALL be judged on the pixels around the lights brighter than the game's threshold, inside the scored region of each reference whose screen draws the game's bloom, and SHALL close only where drawn bloom reads closer than no bloom.

#### Scenario: Bloom closes where it brings the brightest pixels closer

- **GIVEN** a reference whose screen draws the bloom has pixels brighter than the bloom's threshold
- **WHEN** the bloom is drawn and compared with it off
- **THEN** the bloom closes only where the drawn bloom reads closer

#### Scenario: A bloom that reads no closer reopens its field

- **GIVEN** the drawn bloom reads no closer than no bloom on a reference
- **WHEN** the bloom is judged
- **THEN** the bloom's field is re-read

#### Scenario: An interface's white outside the scored region is no light of the scene's

- **GIVEN** a reference shows a white button outside its scored region
- **WHEN** the bloom is judged
- **THEN** neither the button nor the pixels around it are read

### Requirement: A light or sky solve reads a recording without its bloom

A solve of the scene's light, haze or sky from a recording's colours SHALL read them with the game's bloom taken off.

#### Scenario: A frame drawn with its bloom comes back as the scene without it

- **GIVEN** a frame of a bright strip beside a dark face, drawn with the bloom
- **WHEN** the bloom is taken off the frame
- **THEN** the frame is the scene drawn without the bloom

### Requirement: Each hour's clouds match its reference statistics

The login's cloud layer SHALL match each hour's cover and size statistics within the reference's noise.

#### Scenario: Each hour's cloud layer matches its reference

- **GIVEN** a reference frame at an hour
- **WHEN** the cloud layer is compared at that hour
- **THEN** its cover and size fall within the reference's noise

#### Scenario: An hour whose clouds miss their gate is not accepted

- **GIVEN** an hour's cloud layer misses its gate on a reference
- **WHEN** the login is checked
- **THEN** that hour is not accepted

### Requirement: A surface's normal detail leans its normals by its exports' bend

A surface whose exports' normal maps bend its normals SHALL lean its normals by a procedural detail whose amplitude is solved from that bend, and where its own tilt already bends more than its exports, SHALL keep only the share of its tilt that brings the bend to theirs.

#### Scenario: Towers and bridges lean by their exports' bend

- **GIVEN** the exports' normal maps bend the towers' normals and the bridges' normals over their families, and the detail's frequency is the exports' lobe under the cap (design.md, Decisions)
- **WHEN** the login's shape pass is run
- **THEN** the towers' and the bridges' surface detail bend readings hold their gates

#### Scenario: Walkway's rims keep the share its exports' bend allows

- **GIVEN** the walkway's rims bend its normals more than its exports' normal maps do
- **WHEN** the login's shape pass is run
- **THEN** the walkway's surface detail bend reading holds its gate

### Requirement: A surface's structure is matched by its exports' band statistics

A surface's structure SHALL be read term by term, the luminance's variance and each octave band's detail energy, and a family whose albedo is one flat colour or a stand-in SHALL match its exports' terms with a grain of its own fitted to them, never with a pixel score.

#### Scenario: A family's structure loss is read term by term

- **GIVEN** a family's structure is read against its exports'
- **WHEN** its loss is read
- **THEN** each statistic the reference holds reads its own relative error
- **AND** a statistic the reference holds none of is left out

#### Scenario: A family's structure is the root mean square of its terms

- **GIVEN** a family's structure loss is read term by term
- **WHEN** the family's structure is reported
- **THEN** it is the root mean square of its terms' relative errors

#### Scenario: Bridges' structure is matched by a grain fitted to its exports' bands

- **GIVEN** the bridges' albedo is one flat colour and the exports' albedo holds band detail
- **WHEN** the login's surface pass is run
- **THEN** the bridges' structure holds its gate

#### Scenario: Towers' structure is matched by a grain fitted to its exports' bands

- **GIVEN** the towers' shades hold less band detail than their exports' albedo
- **WHEN** the login's surface pass is run
- **THEN** the towers' structure holds its gate

#### Scenario: Walkway's structure is matched by a grain fitted to its exports' bands

- **GIVEN** the walkway's paving holds less band detail than its exports' albedo
- **WHEN** the login's surface pass is run
- **THEN** the walkway's structure holds its gate

#### Scenario: Door's structure is matched by a grain fitted to its exports' bands

- **GIVEN** the door's relief holds less band detail than its exports' albedo
- **WHEN** the login's surface pass is run
- **THEN** the door's structure holds its gate
