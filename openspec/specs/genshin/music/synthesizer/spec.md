## Purpose

The engine's synthesizer that plays a music record. Each note is an oscillator over its instrument's harmonics and its noise from a looped buffer, through one gain following its envelope, and a player schedules the notes ahead of the audio clock `packages/genshin-engine/src/audio/createMusicPlayer.ts`, looping the playlist while its `isLooping` flag is set (`packages/genshin-engine/src/audio/collectMusicSegments.ts`'s `collectMusicSegments`); the login's playlist sets that flag (`{data-root}/genshin-parity/extracted/login/music/playlist.json`, line 2).

## Requirements

### Requirement: Note as harmonics under an envelope

Each note SHALL sound as an oscillator over its instrument's harmonics at the instrument's measured overtone amplitudes, through one gain following its attack, decay and release envelope.

#### Scenario: Note plays

- **WHEN** a note plays
- **THEN** its partials sound at the instrument's overtone amplitudes
- **AND** its gain follows the attack, decay and release envelope

### Requirement: Noise as a seamless loop

The instrument's noise SHALL be a looped buffer built in the spectrum, each band flat at its level, so that no band leaks into another and the loop has no seam.

#### Scenario: Noise loops

- **WHEN** the noise plays
- **THEN** the loop has no audible seam and each band holds its own level

### Requirement: Envelope end is scheduled, not held

A note's envelope SHALL be scheduled to its computed value at the note's end rather than held, so that it ends correctly in browsers that lack holding.

#### Scenario: Note ends in a browser without holding

- **WHEN** a note ends in a browser that lacks holding the envelope
- **THEN** the envelope ends at its computed level

### Requirement: Reproducible voice noise

The player and offline renderer SHALL seed noise by voice position in the segment. Loop positions SHALL be whole sample frames relative to the segment start.

#### Scenario: Voices play the same instrument

- **WHEN** two voices play the same instrument simultaneously
- **THEN** their rumble and high-frequency noise use different phases
- **AND** notes in one voice share the same loop clock, with a reproducible pitch offset for notes accompanied by a recording

### Requirement: Player schedules ahead of the clock

The player SHALL schedule the notes due in the next two seconds every half second and SHALL loop the playlist.

#### Scenario: Playlist plays

- **WHEN** the player is running
- **THEN** notes due in the next two seconds are scheduled every half second
- **AND** the playlist loops

#### Scenario: A timer wakes beyond its lookahead

- **GIVEN** a running audio clock and a delayed timer
- **WHEN** the clock has passed the last scheduled window
- **THEN** the player skips missed attacks and keeps the remaining notes on the original timeline

#### Scenario: Playback restarts while notes remain scheduled

- **WHEN** playback starts again
- **THEN** only the new playlist and timer SHALL remain active
- **AND** stopping SHALL silence the output and clear the timer

### Requirement: Segment rendered offline

A segment SHALL render offline through the same notes the player uses, so the parity score judges what the player plays.

#### Scenario: Segment rendered for scoring

- **WHEN** a segment is rendered offline
- **THEN** it uses the same notes as the live player

### Requirement: Chord fades from its last level

A chord ringing past its segment's end SHALL fade from the level it ended at rather than jump to the next segment's level.

#### Scenario: Chord crosses a segment boundary

- **WHEN** a chord rings past its segment's end
- **THEN** it fades from the level it ended at

## Open

- [ ] **The noise loop has no audible seam and each band holds its own level** — no source yet: no seam or level measurement is recorded, and no test covers the seam; a render of `computeNoiseSamples` (`packages/genshin-engine/src/audio/computeNoiseSamples.ts`) read across its loop boundary, with each band's level, would show it.
