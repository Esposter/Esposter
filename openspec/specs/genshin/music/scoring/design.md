# Music listening score

Every render of the login's music is scored against the game's decoded segment. The score is the measure every music step is fitted and approved against, and it is run by the `listen` command of `genshin:parity` `scripts/src/services/genshinParity/commands/listenCommand.ts`. The latest numbers are the committed snapshot `scripts/src/services/genshinParity/shared/ParityMusicScores.snapshot.md`, which `listen` rewrites, so this page holds the measures and their reading, not the readings.

The report names the trimmed segment's source ids and duration. It recomputes the quarter-second delay control with the same spectrogram, audible frames and floor as the render. The reference length stays fixed. Pitch is shown to six decimals and mean error to three so a small regression remains visible.

## The measures

The reference defines the scoring interval. Each audible frame after the render ends contributes silence to both pitch and level comparisons. Extra audio beyond the reference is outside this score.

- **Pitch agreement** is the mean dot product of the two's pitch classes over the game's audible frames. It is 1 when every frame names the same notes in the same balance `scripts/src/services/genshinParity/music/scoreMusicSegment.ts`.
- **The distance** is each octave band's mean level gap in decibels, from 63 Hz to 8 kHz. It charges timbre and loudness alike `scripts/src/services/genshinParity/music/scoreMusicSegment.ts`.
- **The bias** is each band's gap signed, under 0 where ours is the quieter. It tells a band ours leaves short from one it overfills `scripts/src/services/genshinParity/music/scoreMusicSegment.ts`.
- **The render** is the segment as its own screen plays it, offline on the parity page (`renderMusicSegments`) `scripts/src/services/genshinParity/music/renderMusicSegments.ts`, so the score judges what ships.

## What a score is worth

The controls below use the same `scoreMusicSegment` as `listen` at 22,050 Hz, run on the local playlist at `8cfe01fa52`. Each cell gives pitch agreement followed by mean absolute band error in dB. The comparison keeps the reference duration. A delay inserts silence for the nearest whole number of samples and trims the tail. The other segment starts at zero, with silence after it ends.

| Segment      | Itself       | 250 ms late  | 2 s late     | Other segment |
| ------------ | ------------ | ------------ | ------------ | ------------- |
| `435559168`  | 1.000 / 0.00 | 0.820 / 3.33 | 0.256 / 7.71 | 0.175 / 14.89 |
| `1041996604` | 1.000 / 0.00 | 0.746 / 5.75 | 0.310 / 9.61 | 0.186 / 14.17 |

Both renders beat a quarter-second delay on pitch agreement. Only the second beats that delay on band error. The two pieces have different sensitivity to timing, so each needs its own comparison. Pitch classes fold octaves together. Neither measure assesses the login mix, the silence between segments or the door.

The login comparison uses `login/music` at digest prefix `060df2b9` against the decoded playlist. Segment `435559168` uses source `476352662` for 104 seconds. Segment `1041996604` uses the first 92.75 seconds of source `1045584607`. The first render uses synthesis alone. The second layers recordings over synthesis. The offline comparison excludes the live −5 and −16 dB segment gains and the intervening rest.

| Segment      | Mean error before | Mean error after | Pitch before | Pitch after |
| ------------ | ----------------- | ---------------- | ------------ | ----------- |
| `435559168`  | 5.123 dB          | 5.046 dB         | 0.893251     | 0.893373    |
| `1041996604` | 5.391 dB          | 5.305 dB         | 0.877032     | 0.877033    |

The original player at `8cfe01fa52` and the revised player used the same notes and scorer. The largest gain is in the 63 Hz band. The first segment's 8 kHz bias moved from −0.1 to +1.2 dB even as its mean absolute error fell. These are in-sample measurements. They establish neither a listening preference nor improvements on other tracks.

## Limits of equalisation and loudness correction

The login renders at `a105c1340f` used `renderMusicSegments` with the normal layers and the same spectrogram, audible reference frames and floored octave levels as `scoreMusicSegment`. The two segments had 1,767 and 1,662 audible frames respectively. The table gives mean absolute band errors in dB. Smaller is better.

| Segment      | Current | Fixed EQ fitted and scored on all frames | Fixed EQ held out over time | Extra 0.5 s gain fitted on all bands | Extra 0.5 s gain held out across bands | Best possible common gain per frame |
| ------------ | ------: | ---------------------------------------: | --------------------------: | -----------------------------------: | -------------------------------------: | ----------------------------------: |
| `435559168`  |   5.046 |                                    4.909 |                       5.323 |                                4.447 |                                  4.953 |                               4.190 |
| `1041996604` |   5.279 |                                    4.996 |                       5.141 |                                4.685 |                                  5.177 |                               4.392 |

- `fitHeldOutEqualiser` fits each band on the first half of the audible frames and evaluates it on the second, then swaps the halves. A fixed equaliser worsens the first piece by 0.277 dB and helps the second by 0.138 dB.
- `fitMusicExpression` adds one gain per window to the already shaped render. Use `getFrameSeconds` for the frame centres. Fit alternating bands and evaluate the complementary ones in both directions. Halving the window from 8 s through 0.0625 s gives the smallest held-out errors at 0.5 s for both pieces. At 0.0625 s those errors rise to 5.132 and 5.395 dB despite better training scores. The 0.5 s choice uses these same comparisons, so even its roughly 2% gain needs independent confirmation.
- For the last column, give `fitBroadbandGain` all eight levels with their own floors one frame at a time and average its minimum distances. Even knowing every target frame leaves about 83% of the original error. This bound applies only to adding one dB offset across each frame's bands. It says nothing about the limit for changes to notes, timing or synthesis.

These are estimates on band levels before interpolation or playback. Keep the existing expression and player. Revisit finer dynamics if an independent set of phrases shows a consistent benefit on the actual render, with pitch preserved and no audible pumping. Prioritize the input mismatch in the noise estimate below.

## Rules the score holds

- **The instant attack needed a new balance.** At `5856caca3b` the second segment scored 0.877033 and 5.305 dB. Once immediate attacks reached their peak consistently, leaving both layers at full level gave 0.862290 and 5.270 dB. With pitch-spread noise under the recordings, reducing the immediate oscillator layer by 10 dB gave 0.876744 and 5.250 dB. An 11 dB reduction gave 0.877239 and 5.279 dB and preserved pitch agreement. The first segment keeps its original voicing. Spreading noise on purely synthetic notes raised its error to 5.223 dB. Tapering the upper harmonics reduced error to 5.031 dB but dropped pitch to 0.892546.
- **The scheduler was also checked across a full loop.** In Edge an `OfflineAudioContext` ran the live scheduler with one-second clock advances and all 21 recordings, then two seconds of the next loop. Compared with rendering the second segment alone at its playback gain, waveform correlation rose from 0.958520 to 0.99999975 at 48 kHz and from 0.993148 to 0.999314 at 22,050 Hz. Both gains were within 0.003 dB of their settings. The first 10.014-second rest was silent. The second included the preceding release at about 0.000088 RMS. This checks scheduling and gain independently of resemblance to a source.
- **The recordings' solve applies the pitch regression rule.** A mix that loses the base's pitch agreement is tried again at a lower share (see [sampled instruments](../../sampled-instruments/design.md), and `scripts/src/services/genshinAssets/music/solveSampledVoices.ts`).
- **The band measure is a proxy for the score.** Solved in the score's own bands, the solve's distance came within a few tenths of a decibel of what `listen` then measured.

## Other measures

The parity commands read three further measures from the same frames.

- **The noise read back** (`genshin:parity noise`) estimates noise from the reference and render using the published notes. The command reports each voice's retained note count and identifies the measurement before live gain. The [instrument fit](../voices/design.md) precedes pruning. The reference estimate does not reproduce the stored values. For the first segment's first voice at 63 Hz the stored value is 0.0170, the reference estimate 0.0717 and the rendered estimate 0.0323. At 125 Hz these are 0.0240, 0.0000 and 0.0604. Comparing the render directly with stored levels cannot isolate a player defect.
- **The attacks** (`genshin:parity attacks`) count how often each octave band's level jumps by the attack threshold from one frame to the next, in our render and in the game's (`computeAttackShares`) `scripts/src/services/genshinParity/commands/attacksCommand.ts`, `scripts/src/services/genshinParity/music/computeAttackShares.ts`. The listening score cannot hear this `scripts/src/services/genshinParity/music/scoreMusicSegment.ts`: a band's mean gap reads a note that dies too soon and the next one striking over it the same as two notes ringing. The attacks measure what the ear reports, scattered single notes rather than a smooth line.
- **The decay** (`genshin:parity decay`) `scripts/src/services/genshinParity/commands/decayCommand.ts` reads each band's gap by how long before it the last note began, so a band ringing over the game's shows by a note's age.

## Key files

| File                                                                      | Role                                                              |
| :------------------------------------------------------------------------ | :---------------------------------------------------------------- |
| `scripts/src/services/genshinParity/music/scoreMusicSegment.ts`           | Pitch agreement and each octave band's distance                   |
| `scripts/src/services/genshinParity/music/renderMusicSegments.ts`         | Each segment rendered by its screen, beside the game's            |
| `scripts/src/services/genshinParity/commands/noiseCommand.ts`             | The noise solve read back from our render and from the game's     |
| `scripts/src/services/genshinParity/commands/attacksCommand.ts`           | How often each band jumps between frames, ours against the game's |
| `scripts/src/services/genshinParity/music/computeAttackShares.ts`         | The share of a band's frames that jump                            |
| `scripts/src/services/genshinParity/commands/decayCommand.ts`             | Whether ours rings past the game's, band by band, by a note's age |
| `scripts/src/services/genshinParity/shared/ParityMusicScores.snapshot.md` | The last `listen`, committed                                      |
| `scripts/src/services/genshinParity/music/characterizeMusicBands.ts`      | What each band of the game's sound holds, for `bands`             |

## Sources

- [A Diffusion-Based Generative Equalizer for Music Restoration](https://arxiv.org/html/2403.18636), Moliner, Turunen, Elvander and Välimäki, section 3.4: the equaliser taken as the ratio of two long-term average spectra. A time average assumes the signal's balance holds throughout and weighs louder sections more, so it is a starting point rather than a remedy on its own, which is why no equaliser ships.

## Open

- [ ] **The game's noise reading reproduces what ships** — unresolved: the reference estimate disagrees with the stored values (under "The noise read back" above, 0.0170 stored against 0.0717 at 63 Hz, and 0.0240 against 0.0000 at 125 Hz); `pnpm -C scripts genshin:parity noise` must print each band's reading of the game beside what ships, the two agreeing.
- [ ] **Solved in the score's own bands, the solve's distance came within a few tenths of a decibel of what `listen` measured** — no source yet: no solve-against-`listen` comparison is recorded; `pnpm -C scripts genshin:parity listen` printing the same render's distance beside the solve's would show it.
