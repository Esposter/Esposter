# Music synthesizer

The synthesizer is `genshin-engine`'s audio module `packages/genshin-engine/src/audio/`. It plays each note of a [voice](../voices/design.md) from that voice's fitted instrument, so the synthesizer is the music's base: a voice's recording, when one is layered, plays beside its synthesized note rather than in place of it ([sampled instruments](../../sampled-instruments/design.md)).

## Notes and noise

The live player prepares waveforms and noise buffers for instruments due in the first scheduling window before it reads the playlist start time. This keeps the opening attacks together even when the context clock advances during setup. Later windows reuse those buffers and prepare new instruments on demand.

- **Each note is an oscillator over the instrument's harmonics.** A note's partials are sounded at the instrument's measured overtone amplitudes, through one gain following the instrument's attack, decay and release envelope `packages/genshin-engine/src/audio/scheduleMusicNote.ts`.
- **The noise is a looped buffer built in the spectrum.** `computeNoiseSamples` builds the buffer over the engine's `transformFourier` `packages/genshin-engine/src/audio/computeNoiseSamples.ts`, with every band in the one transform: each band is flat between its half octaves at the level the instrument gives it. So no band leaks into another, and the loop has no seam.
- **An instant attack sets the peak once.** Starting a zero-length ramp at zero and ending it at the peak on the same sample made an immediate note nearly silent at some positions on the audio clock. A note of zero duration starts neither source. When a recorded layer actually plays, its transient leads the immediate attack and the synthetic layer plays 11 dB lower. Missing samples leave the full attack intact.
- **The envelope's end is worked out, not held.** The envelope's value at the note's end is computed and scheduled, rather than held with `cancelAndHoldAtTime`, which Firefox lacks `packages/genshin-engine/src/audio/scheduleMusicNote.ts`.
- **The instrument sets the phases.** Purely synthetic voices distribute harmonic phases over a cycle using the Schroeder formula. A voice fitted with a recording keeps the sine phases it had during layering, even if a file fails to load. Changing those phases under the recorded layer reduced the second segment's pitch agreement to 0.876.
- **Noise follows the segment clock.** Each voice uses its index in the segment as a seed. Sharing the same instrument across two voices still gives each its own noise buffer. The 125 Hz band retains a common phase because separating it reduced first-segment pitch agreement from 0.89325 to 0.89304 in isolation. Notes within a voice share the loop. A note with a playing recording offsets its noise by a pitch-dependent fraction of one millisecond. A golden-ratio step spreads octaves through that interval. This weakens coherent high-frequency noise while limiting phase separation at 125 Hz to about 45 degrees. Both the start time and the offset land on sample frames to avoid the attenuation from interpolating the high bands. The offset comes from the note's time within the segment, so restarting the playlist later keeps the same noise.

## The player

- **`createMusicPlayer` schedules ahead of the clock.** A restart disconnects the old output and clears the timer before connecting a fresh output. A timer tick with no audio clock progress leaves the scheduled window alone. A stall longer than the lookahead skips overdue attacks on both layers and resumes at the current playlist time. It schedules the notes due in the next two seconds every half second `packages/genshin-engine/src/audio/constants.ts`, and loops the playlist while its `isLooping` holds.
- **`renderMusicSegment` renders one segment offline** through the same notes, so the parity page scores what the player plays `packages/genshin-engine/src/audio/renderMusicSegment.ts`.
- **Each segment has its own expression gain.** The segment plays its notes through a gain of its own, which the [expression](../expression/design.md) ramps between the windows' centres (`scheduleMusicExpression`) `packages/genshin-engine/src/audio/scheduleMusicExpression.ts`. A chord ringing past its segment's end fades from the level it ended at rather than jumping to the next segment's `packages/genshin-engine/src/audio/createMusicPlayer.ts`.

## Open

The noise loop's seam and band levels are open in the [spec](spec.md).

- [ ] **Firefox lacks `cancelAndHoldAtTime`** — no source yet: no browser compatibility record is cited, and the workspace holds no "@mdn/browser-compat-data" package; a Firefox run printing whether `cancelAndHoldAtTime` exists on the audio parameter type would settle it.

## Key files

| File                                                           | Role                                                             |
| :------------------------------------------------------------- | :--------------------------------------------------------------- |
| `packages/genshin-engine/src/audio/createInstrumentWave.ts`    | Harmonic phase and amplitude for each instrument                 |
| `packages/genshin-engine/src/audio/computeNoiseSamples.ts`     | An instrument's noise, its bands built in one spectrum           |
| `packages/genshin-engine/src/audio/scheduleMusicNote.ts`       | One note's oscillator and envelope                               |
| `packages/genshin-engine/src/audio/createMusicPlayer.ts`       | The live player                                                  |
| `packages/genshin-engine/src/audio/scheduleMusicExpression.ts` | A segment's expression ramped on the gain its notes play through |
| `packages/genshin-world/src/components/Login/Music/Index.vue`  | Where the login's music plays                                    |

## Sources

The additive model the synthesizer follows, one envelope per harmonic, is cited on the [voices](../voices/design.md) page.
