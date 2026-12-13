# Music synthesizer

The synthesizer is `genshin-engine`'s audio module `packages/genshin-engine/src/audio/`. It plays each note of a [voice](../voices/design.md) from that voice's fitted instrument, so the synthesizer is the music's base: a voice's recording, when one is layered, plays beside its synthesized note rather than in place of it ([sampled instruments](../../sampled-instruments/design.md)).

## Notes and noise

The live player prepares waveforms and noise buffers for instruments due in the first scheduling window before it reads the playlist start time. This keeps the opening attacks together even when the context clock advances during setup. Later windows reuse those buffers and prepare new instruments on demand.

- **Each note is an oscillator over the instrument's harmonics.** A note's partials are sounded at the instrument's measured overtone amplitudes, through one gain following the instrument's attack, decay and release envelope `packages/genshin-engine/src/audio/scheduleMusicNote.ts`.
- **The noise is a looped buffer built in the spectrum.** `computeNoiseSamples` builds the buffer over the engine's `transformFourier` `packages/genshin-engine/src/audio/computeNoiseSamples.ts`, with every band in the one transform: each band is flat between its half octaves at the level the instrument gives it. So no band leaks into another, and the loop has no seam.
- **The envelope's end is worked out, not held.** The envelope's value at the note's end is computed and scheduled, rather than held with `cancelAndHoldAtTime`, which Firefox lacks `packages/genshin-engine/src/audio/scheduleMusicNote.ts`.
- **Every note reads the noise from the loop's clock.** Each note's noise starts at the loop clock's current position, with one phase per band across every buffer `packages/genshin-engine/src/audio/scheduleMusicNote.ts`, which overfills the lowest band: a known defect, explained with the remedies that did not ship under [music](../README.md#not-yet).

## The player

- **`createMusicPlayer` schedules ahead of the clock.** A restart disconnects the old output and clears the timer before connecting a fresh output. A timer tick with no audio clock progress leaves the scheduled window alone. It schedules the notes due in the next two seconds every half second `packages/genshin-engine/src/audio/constants.ts`, and loops the playlist while its `isLooping` holds.
- **`renderMusicSegment` renders one segment offline** through the same notes, so the parity page scores what the player plays `packages/genshin-engine/src/audio/renderMusicSegment.ts`.
- **Each segment has its own expression gain.** The segment plays its notes through a gain of its own, which the [expression](../expression/design.md) ramps between the windows' centres (`scheduleMusicExpression`) `packages/genshin-engine/src/audio/scheduleMusicExpression.ts`. A chord ringing past its segment's end fades from the level it ended at rather than jumping to the next segment's `packages/genshin-engine/src/audio/createMusicPlayer.ts`.

## Open

The noise loop's seam and band levels are open in the [spec](spec.md).

- [ ] **The shared noise phases overfill the lowest band** — no source yet for the cause: the committed snapshot's 63 Hz bias is 3.5 and 1.7 dB, ours louder (`scripts/src/services/genshinParity/shared/ParityMusicScores.snapshot.md`'s `63 Hz bias` column, its `LoginMusic` rows for segments `435559168` and `1041996604`), so the overfill is measured; `pnpm -C scripts genshin:parity listen` run with one phase per note would show whether the shared phases cause it.
- [ ] **Firefox lacks `cancelAndHoldAtTime`** — no source yet: no browser compatibility record is cited, and the workspace holds no "@mdn/browser-compat-data" package; a Firefox run printing whether `cancelAndHoldAtTime` exists on the audio parameter type would settle it.

## Key files

| File                                                           | Role                                                             |
| :------------------------------------------------------------- | :--------------------------------------------------------------- |
| `packages/genshin-engine/src/audio/computeNoiseSamples.ts`     | An instrument's noise, its bands built in one spectrum           |
| `packages/genshin-engine/src/audio/scheduleMusicNote.ts`       | One note's oscillator and envelope                               |
| `packages/genshin-engine/src/audio/createMusicPlayer.ts`       | The live player                                                  |
| `packages/genshin-engine/src/audio/scheduleMusicExpression.ts` | A segment's expression ramped on the gain its notes play through |
| `packages/genshin-world/src/components/Login/Music/Index.vue`  | Where the login's music plays                                    |

## Sources

The additive model the synthesizer follows, one envelope per harmonic, is cited on the [voices](../voices/design.md) page.
