## Purpose

Where a parity screen's reference images and recordings come from, how the installed game is recorded without being driven, and the capture pinned to its window.

## Requirements

### Requirement: Reference images are committed as lossless WebP

A reference image SHALL be committed to the repository as a lossless WebP file: beside its fixture variant's snapshot when it is that variant's reference, and flat in the references folder under its id otherwise. Its manifest row SHALL name its sha256, size, dimensions, attribution and source.

#### Scenario: Reference committed beside its snapshot

- **GIVEN** a fixture variant's reference, which is the entry that renders the fixture as it is: its first whole-screen entry with no `props` override, or else its first entry with no `props` override; where every live entry overrides `props`, its first whole-screen entry, or else its first live entry
- **WHEN** the reference is packed
- **THEN** its file is `Index.reference.webp` or `Index-<variant>.reference.webp` in the fixture's folder, beside its snapshot
- **AND** its sha256 is the one its manifest row names

#### Scenario: Other reference committed flat

- **GIVEN** a reference that is not its fixture variant's reference, or whose screen has no fixture
- **WHEN** the reference is packed
- **THEN** its file is `<id>.webp` in the references folder beside the manifest

#### Scenario: Reference fetched or recorded

- **GIVEN** a reference a screen is judged against, sourced from a wiki file or a recording's frame
- **WHEN** the reference is packed
- **THEN** its manifest row names the wiki file, or the recording and the second, that the reference comes from

#### Scenario: Reference with an input missing is refused

- **GIVEN** a reference the manifest holds, or with a screenshot or plate in the scratch folder, and an input its entry needs that is not there: its screenshot, or the plate its entry names
- **WHEN** `references pack` runs
- **THEN** it writes nothing for that reference, neither its files nor its row, and names the missing file by its planned path
- **AND** the run packs the other references and exits 1 at the end

#### Scenario: Reference with nothing packed yet

- **GIVEN** a reference with no manifest row and no file in the scratch folder
- **WHEN** `references pack` runs
- **THEN** it is reported as having no screenshot, and the run exits 0

### Requirement: A reference is read from its committed file

A command that reads one reference SHALL read its committed file, and a reference whose file is missing SHALL stop that command with the id and the path to add. A command over every reference, `compare --all` and `verify`, SHALL collect each missing file instead: it names each by its id and path, measures or checks the others, and exits 1 once it has finished.

#### Scenario: Reference read by a command

- **GIVEN** a map entry with a reference whose committed file is on disk
- **WHEN** `compare`, `verify`, `approve` or a passes command reads the reference
- **THEN** it reads the committed file, with nothing fetched

#### Scenario: Reference file missing

- **GIVEN** a map entry with a reference whose committed file is not on disk
- **WHEN** a single-id command reads the reference
- **THEN** the command fails naming the id and the path to add
- **AND** no comparison is scored against another image

#### Scenario: Reference file missing in a run over every reference

- **GIVEN** a map entry with a reference whose committed file is not on disk
- **WHEN** `compare --all` or `verify` reaches it
- **THEN** the run names the reference's id and the path to add, and goes on to the other references
- **AND** `compare --all` writes the scores it has, and both exit 1 once they have finished

#### Scenario: A reference's check throws

- **GIVEN** a reference whose committed image cannot be read, so its check throws
- **WHEN** `verify` checks every reference
- **THEN** that reference is reported as failing, with the reason it could not be checked
- **AND** every other reference is still checked and printed, and the run exits 1 at the end

### Requirement: Committed reference files match their manifest rows

Every committed reference file SHALL be named by a map entry or a manifest plate row, SHALL hash to the sha256 its row holds, and SHALL be no larger than 7,500,000 bytes.

#### Scenario: Committed file differs from its row

- **GIVEN** a committed reference file whose bytes hash to other than its row's sha256
- **WHEN** the committed-references test runs
- **THEN** the test fails naming the reference

#### Scenario: Committed file named by nothing

- **GIVEN** a committed WebP file that no map entry or plate row names
- **WHEN** the committed-references test runs
- **THEN** the test fails naming the file

#### Scenario: Committed file over the ceiling

- **GIVEN** a committed reference file larger than 7,500,000 bytes
- **WHEN** the committed-references test runs
- **THEN** the test fails naming the file

### Requirement: Published sources are searched before the game is recorded

A reference SHALL come from published sources wherever the wiki, the community's data or public videos already show it, and the installed game SHALL be recorded only for what none of them shows.

#### Scenario: Screen already published

- **GIVEN** a screen whose look the wiki shows
- **WHEN** its reference is sought
- **THEN** the wiki's screenshot is used before any recording is made

#### Scenario: Only the game shows it

- **GIVEN** a detail that no published source shows
- **WHEN** its reference is sought
- **THEN** a best estimate is marked provisional until the game is recorded

### Requirement: The installed game is recorded without any input sent to it

A recording of the installed game SHALL send the game no input, the player playing while the recording runs.

#### Scenario: Recording runs during play

- **GIVEN** the player is playing the installed game
- **WHEN** a recording runs
- **THEN** no input is sent to the game

### Requirement: A recording contains only the game's own window

A recording SHALL contain only the game's own window, so that no other window, the desktop, the cursor or an overlay reaches the file.

#### Scenario: Player switches to another window

- **GIVEN** a recording of the game is running
- **WHEN** the player switches to another application
- **THEN** that application's content does not reach the recording

### Requirement: An armed recording waits for the game's window

A recording armed before the game starts SHALL wait for the game's window to open and SHALL take it from its first frame.

#### Scenario: Recording armed before launch

- **GIVEN** a recording is armed before the game starts
- **WHEN** the game's window opens
- **THEN** the recording starts with the window's first frame

### Requirement: A recording is encoded at full frame rate and stays readable if cut short

A recording SHALL be encoded at 60 frames a second, near-lossless, in a container that stays readable if the recording is cut short.

#### Scenario: Recording cut short

- **GIVEN** a recording is stopped before its planned end
- **WHEN** the file is read
- **THEN** the frames written so far are readable

### Requirement: A minimised game ends a recording by the clock

A recording SHALL end at its length in real time when the game is minimised and gives no frames.

#### Scenario: Game minimised during recording

- **GIVEN** a recording of the game is running
- **WHEN** the game is minimised and gives no frames
- **THEN** the recording ends at its length in real time

### Requirement: The encoder is refused unless it matches its pinned checksum

The encoder SHALL be fetched as one pinned release, and SHALL be refused when the fetched release does not match its pinned checksum.

#### Scenario: Fetched encoder matches the pin

- **GIVEN** the encoder is needed for the first time
- **WHEN** the pinned release is fetched and its checksum matches
- **THEN** the encoder is unpacked into the shared tool cache

#### Scenario: Fetched encoder does not match the pin

- **GIVEN** the encoder is needed for the first time
- **WHEN** the fetched release does not match its pinned checksum
- **THEN** the encoder is refused

### Requirement: A reference is a committed screenshot or wiki file

A reference SHALL be a committed screenshot of the game or a committed wiki file, and the repository SHALL NOT name a recording or a second of one as a reference, except in the reference's `source`, which names the recording and the second its screenshot was sampled from so a person can sample it again.

#### Scenario: Reference is a committed screenshot or wiki file

- **GIVEN** a reference a screen is judged against
- **WHEN** the reference is recorded in the manifest
- **THEN** it is a committed image whose object the manifest names, a labelled screenshot or a wiki file
- **AND** no recording or second of a recording is named as the reference's image

#### Scenario: Source names the recording and second it was sampled from

- **GIVEN** a reference whose screenshot was sampled from a recording
- **WHEN** the reference is recorded in the manifest
- **THEN** its `source` names the recording and the second the screenshot was sampled from
- **AND** the reference is still the committed screenshot

#### Scenario: Reference names a recording as its image

- **GIVEN** a reference entry that names a recording to read in place of a committed file
- **WHEN** the reference map is typechecked
- **THEN** typecheck fails and names the entry

### Requirement: A map edit never moves a committed reference silently

A map edit that would move a fixture variant's committed primary reference SHALL be refused, naming the one git mv that moves the file.

#### Scenario: A map edit that moves a committed reference is refused with its git mv

- **GIVEN** a fixture variant whose committed primary reference sits beside its snapshot
- **WHEN** a map edit adds a second whole-screen reference to that variant
- **THEN** the plan fails, names the git mv that moves the committed file to its flat path, and changes no file
