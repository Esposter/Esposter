import type { ReferenceTopic } from "genshin-interface";

import { InvestigationOutcome } from "genshin-interface";

// The door's sound as it opens: the burst on the recording and the two sounds of the game's first package
export const doorSoundTopic: ReferenceTopic = {
  investigations: [
    {
      method:
        "The wiki's API, list=search&srnamespace=6, for login door sound, Celestia door, login sfx, door open ogg",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "No login sound is published: the wiki's file search for the login, its door and its sounds turns up only voice lines and stills",
    },
    {
      method:
        "yt-dlp's audio of yt-rBnfA4pXw6U, its frames' luminance at 60 a second and its octave bands' levels every 50 milliseconds",
      outcome: InvestigationOutcome.Found,
      result:
        "The door recording's video holds no audio, so its audio was fetched apart. Its screen first whitens at 14.633 seconds, the click; the music falls away from 14.3 and a broadband burst rises from 15.05, peaking at 15.25 with every octave band from 125 Hz to 8 kHz within a few decibels, and dies away until the recording ends at 16.5",
    },
    {
      method:
        "Every sound of Minimum.pck decoded by vgmstream, scored by the cosine of its band envelopes against the burst's over the music's level before the click at every start, then the two best fitted together at every start and gain",
      outcome: InvestigationOutcome.Found,
      result:
        "Minimum.pck, the package the game loads first, holds two banks and five streamed sounds, four of them music; one bank holds 25 sounds of its own. Matched against the burst over the music by their bands' envelopes from 1 kHz to 8 kHz, a broadband rush of 1.99 seconds scores 0.895 starting at 15.03 and a lower rumble of 1.49 seconds 0.874 at 14.95, the rest 0.81 and under. Fitted together in every octave band, both at the level they are stored at, the rumble from 14.95 and the rush a tenth of a second after, they leave 3.07 decibels of the burst's level unexplained",
    },
    {
      method:
        "Each sound's strongest spectral peaks; the door sound fit's levels rendered by computeSoundEffectSamples and fitted to the burst as the game's were",
      outcome: InvestigationOutcome.Adopted,
      result:
        "Neither sound has a pitch: their spectra's peaks fall at no harmonic series, so each is noise whose level moves in each octave band, which our noise plays from those levels alone. Rendered so, the door's sound leaves 3.08 decibels of the burst unexplained, as the game's own two do, at the level the fit gives it, starting 0.32 seconds after the click",
    },
    {
      method:
        "genshin:assets sounds over the door recording's audio from 14.633 to 16.5 seconds: every sound of Minimum.pck by its bands' levels from 1 kHz every 25 milliseconds, then every set of the best five, its starts refined, under one gain over every band",
      outcome: InvestigationOutcome.Adopted,
      result:
        "The rush scores 0.928 from 15.025 seconds and the rumble 0.913 from 14.950, the rest 0.784 and under. The rumble alone leaves 4.19 decibels unexplained, the rumble and the rush 75 milliseconds after it 3.31, and a third sound 3.27, so the door is the pair, the rush now 75 milliseconds after the rumble rather than the tenth of a second the earlier match read at 50 millisecond frames. A gain a band instead of one over every band reads the rumble alone at 1.99, better than the pair's 3.01: it lets the rumble stand in for the rush's top octaves",
    },
    {
      method:
        "genshin:assets sounds over the door recording's audio from 11 to 13.6 seconds, where the door assembles itself before the click",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "No set settles: the best sound scores 0.871 against the burst's 0.928, and each sound added to a set still buys about half a decibel, from 7.33 decibels unexplained for one sound to 5.13 for five, with the login's own music among the matches. The music fills the window, so whether the game plays a sound as the door assembles is not separable from this recording",
    },
    {
      method:
        "The door's two sounds decoded in both channels, their channels' correlation, and our render scored against their mix in thirds of an octave every 5 milliseconds; resynthesized from their own readings at each band width, frame and channel count, and a second resynthesis against the first",
      outcome: InvestigationOutcome.Adopted,
      result:
        "The two sounds are stereo, their channels correlated 0.46. The octave-band fit sat 8.84 decibels off them: its mono downmix read every band about three decibels over each channel's own level, and its bands stopped at 11 kilohertz where the sounds run to 20. Resynthesized from their own readings, thirds of an octave in two channels sit 2.74 to 2.83 decibels off whatever the frame, octaves 3.6 to 3.9, and two resyntheses 3.32 off each other, the noise's own grain. The onset rises over about a quarter second with no click, which 25 millisecond frames follow. Fitted as three noises a band in two channels, each band scaled once by its render read back, the door sits 3.26 decibels off on that measure, and 2.12 on genshin:parity effects with every band within about a decibel and its channels correlated 0.53",
    },
    {
      method:
        "readGameMixVolumes over the sounds playing the door's two sources, and the nodes and buses above them in the banks as wwiser dumps them: each node's volume, filters and effects up to the master bus",
      outcome: InvestigationOutcome.Found,
      result:
        "The game does not play the two at the level they are stored at. Through its sound and the mixers above it the rumble plays 16 decibels over its source and the rush 9, so the rumble stands 7 decibels further over the rush than the fit lays them, and both pass a shared mixer's low-pass of 20 and high-pass of 15 on Wwise's scale, then the effects bus's compressor (threshold -9 decibels, ratio 4, no attack, release 0.15 seconds), then the master's 5 decibels down and its peak limiter (threshold -2 decibels, ratio 50). The login's first piece plays 5 decibels under its source through the same master, so before the compressor the game's door stands 16 decibels over that piece where ours, at its sources' level beside the music's mix volume, stands 5 over. Not applied: the filters' cutoffs on Wwise's scale sit behind Audiokinetic's documentation's captcha, and the compressor's detector is not published, while the door recording's music matches neither of the login's pieces at any offset, so the door cannot be read out from under it to measure either",
    },
    {
      method:
        "readGameSoundEffect laying each matched sound at the volume readGameMixVolumes reads for its source, every bus up to the master's, then the door fitted again (fit login --only sounds) and scored (genshin:parity effects), and the login's player sending the door through a compressor at the effects bus's settings and a limiter at the master's",
      outcome: InvestigationOutcome.Adopted,
      result:
        "The rumble now plays 16 decibels over its source and the rush 9, the door 11 decibels nearer the music's level than at the sources'. Fitted so, the door reads 2.18 decibels off the game's sounds at their mix volumes, its channels correlated 0.58 against 0.53, every band's bias within about a decibel, as at the sources' level. The player's compressor holds the effects bus's -9 decibels, 4 to 1, no attack and 0.15 seconds' release, its threshold 5 decibels lower since the data carries the master's 5 down; the master's limiter holds -2 decibels at 20 to 1, the most a browser's compressor takes, against the game's 50. Neither dynamic is scored, since the recording's music hides the door",
    },
    {
      method:
        "A one-off analysis of the English recording's audio, not committed: its band under 150 hertz as a root-mean-square every 50 milliseconds against the music's own level (7.5 to 10.5 seconds and 14.0 to 15.0), the thirds of an octave of 11.6 to 13.2 seconds against 8.0 to 10.5, and a spectrogram from 8 to 16 seconds read by eye",
      outcome: InvestigationOutcome.Found,
      result:
        "The game plays a low layer while the door forms. The music's band under 150 hertz sits at -40.4 decibels, and the layer's own level in that band is -32 decibels from 11.0 seconds, -27 to -30 from 12.0 to 13.5, and it is gone by 13.9. Its excess lies in 30 to 100 hertz, 15 to 26 decibels over the pre-door spectrum at 40 to 80 hertz and little above 250 hertz, while the 150 to 600 hertz band holds its baseline to 12.5 seconds. The layer starts 0.6 seconds before the first piece shows at 11.6, and the click's rumble and rush reach -28 decibels in the same band. A sustained line near 100 hertz is present from 10.6 seconds. The 13.0 to 13.5 second swell lifts the whole spectrum by about 4 decibels, so the layer's level there is an upper bound",
    },
    {
      method:
        "genshin:assets sounds over the English recording's audio from 11.0 to 13.6 seconds and from 11.6 to 13.2, every sound of Minimum.pck by its octave bands from 63 hertz up. A lowest band of 31 hertz and one of 60 hertz selected the same bands then, since the matcher's bands began at the music's 63 hertz",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "No game sound matches the layer. The best single sound scores 0.79 from 11.9 seconds, a 2.85-second sound (0.775 over 11.0 to 13.6), and the best set of five leaves 5.9 decibels unexplained, where the door's own pair leaves 3.07 under the full-band match; the click's rumble scores 0.55 there",
    },
    {
      method:
        "The matcher's octave bands widened to start at 31.5 hertz, one bin of a frame below the music's 63 hertz band, and tested on pure tones: a 40, 50 or 60 hertz tone puts 35.5, 10.5 and 1.2 percent of its power in the 31.5 hertz band and the rest in the 63 hertz band",
      outcome: InvestigationOutcome.Found,
      result:
        "The 31.5 hertz band reads a frame's first bin alone, so a tone splits between it and the 63 hertz band, evenly near 35 hertz. The layer's excess lies in 30 to 100 hertz, mostly 40 to 80: the 63 hertz band held most of it, but a 40 hertz part puts 35.5 percent of its power in the 31.5 hertz band, which the pre-widening matcher never read, so the widening changes what the matcher reads of the layer and the earlier matcher saw only part of it. The 63 hertz searches above and the 31.5 hertz bank search below both find no sound",
    },
    {
      method:
        "genshin:assets sounds over the English recording's audio from 11.0 to 13.6 seconds and from 11.6 to 13.2, with the octave bands from 31.5 hertz up, over every sound of Banks0 to Banks31: 69,170 unique sounds, each decoded by vgmstream r2168, the macOS build of the release that loads against the FFmpeg Homebrew now ships, and scored by the repo's own matching functions over a bounded pool",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "No bank sound matches the layer, and none clears the door pair's 0.91 and 3 decibels. Over 11.0 to 13.6 seconds the best single sound scores 0.798 (379943834, from 11.200 seconds), and the best set of four leaves 6.96 decibels unexplained. Over 11.6 to 13.2 seconds the best scores 0.788 (583669560, from 11.925 seconds), and the best set of four leaves 4.95 decibels. The same top sounds came out of re-scoring only the 63-hertz searches' candidates, so the candidate rule missed none of the top",
    },
    {
      method:
        "The English recording's low bands from 31.5 to 125 hertz read every 25 milliseconds from 10.5 to 14.5 seconds, with each frame that rises 3 decibels over the one before and peaks within a tenth of a second marked as an onset (a one-off script, not committed)",
      outcome: InvestigationOutcome.Found,
      result:
        "Four separate thuds come before the dense run, peaking at 10.70, 11.25, 11.73 and 12.15 seconds, and the run that follows holds from about 12.3 to 13.7 seconds. The spectrogram shows the same: short separate sounds, then a dense run, not one long layer",
    },
    {
      method:
        "The forming animation's door pieces from the record login/door: each piece's lift samples at 30 hertz, its displacement from rest, and the times it has moved 10, 50 and 90 percent of its travel after the rise",
      outcome: InvestigationOutcome.Found,
      result:
        "All thirteen pieces move together: each begins 33 to 100 milliseconds after the rise, reaches half its travel between 0.17 and 0.37 seconds, and 90 percent between 0.33 and 0.80 seconds. The animation has no piece-by-piece schedule, so the thuds line up only roughly: the 11.73-second thud with the pieces' starts, the 12.15-second thud with their 90 percent arrivals, the 11.25-second thud half a second before the rise, and the 10.70-second thud before the forming begins",
    },
    {
      method:
        "The four thuds as a measured stand-in: each band at 31.5, 63 and 125 hertz read at the thud's peak frame and decayed with a 120-millisecond time constant, the dense run as the steady level over 12.3 to 13.7 seconds, scored with the envelope layer's cosine and window, and two controls with the same levels moved half a second later and earlier (a one-off prototype, not committed)",
      outcome: InvestigationOutcome.Found,
      result:
        "Aligned, the four thuds score 0.623, and the three that come after the forming begins 0.626, against the envelope layer's 0.518, with a residual of 20.4 decibels against 21.7. Moved half a second late, the same levels score 0.574, and half a second early 0.512, which is the envelope layer's score, so the timing carries the gain. The levels are the recording's own, so the score is a fit to the recording rather than an independent match, and the half-second-early control is the floor for a misaligned copy",
    },
    {
      method:
        "The shipped forming rendered offline exactly as the composable plays it: each thud's 63 and 125 hertz noise under its time constant, the dense run with 50-millisecond fades, scored over the envelope layer's windows (a one-off script, not committed)",
      outcome: InvestigationOutcome.Found,
      result:
        "The candidate stand-in, rendered as the forming would play it, scores 0.632 cosine over 11.0 to 13.6 seconds and 0.612 over 11.0 to 13.9, leaving 21.4 decibels unexplained over 11.0 to 13.6, against the envelope layer's 0.518, 0.507 and 21.7. Its schedule is three thuds at -500, -20 and +400 milliseconds from the rise, each left out if its onset has passed, and the dense run from +550 to +1950 milliseconds. It is not shipped: the envelope layer still plays, since the candidate's levels are the recording's own and no change to the sound was approved. The 31.5 hertz power is left out, since the noise model's lowest band is 63 hertz",
    },
    {
      method:
        "Each thud matched on its own against the bank sounds, onset-aligned: a 0.3-second cut from 25 milliseconds before its onset, the quarter second before it taken out as the matcher does, scored by findSoundStart's best start and the aligned start, every sound decoded one at a time and deleted after reading (a one-off script, not committed); Banks0 to 9, Banks16 to 19, Banks30 to 31 and Minimum.pck finished, Banks10 to 15 and Banks20 to 29 stopped part-way",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "Finished groups scored 41,880 sounds per thud, and the stopped groups read further sounds before they were stopped. The best sound for the 10.70 and 11.25-second thuds scores 0.76 (99.9th percentile of the scored sounds 0.69), for 11.73 0.84 (0.76) and for 12.15 0.88 (0.82). No sound is the best match of more than one thud, so no single source is evident. The 12.15-second match, sound 196815455 starting 0.025 seconds in, is not verified. The music and streamed packages were not searched, and the scored sounds' decoded WAVs were deleted",
    },
    {
      method:
        "The envelope layer that ships: the 63 hertz octave band of the engine's own noise at -27 decibels, under an attack of 1.0 second, a hold of 1.5 and a release of 0.4, started by the scene when the door's copy is a lead's glide from its rise",
      outcome: InvestigationOutcome.Adopted,
      result:
        "The band covers 44.5 to 89 hertz, which holds the layer's excess at 40 to 80 hertz (15 to 26 decibels over the pre-door spectrum); the parts from 30 to 44 and from 89 to 100 hertz are left out. The envelope gives 2.9 seconds from the layer's 11.0-second onset to its fall by 13.9, and the level is the band's -27 decibels, which the layer holds at -27 to -30 from 12.0 to 13.5 seconds. The layer ships in no record, its levels being its envelope's own, so no publish is owed. The lead is 750 milliseconds before the rise, the onset at 11.0 seconds against the first piece's rise at 11.75. The glide holds its pace from the door being due until it rises, so the lead holds whenever the glide has that long to fly after the due; the walkway's copies are 16 metres, so a due within the lead of the rise starts the layer with the due. The layer's match is not measured here: the search above is its reference",
    },
    {
      method:
        "The Genshin opening at the dev site, driven by Edge under --autoplay-policy=user-gesture-required, with an init script logging every AudioContext's state and every AudioBufferSourceNode's start with its gain chain: the title pressed, then the door pressed once the forming's layer had started (a one-off probe, not committed)",
      outcome: InvestigationOutcome.Found,
      result:
        "The autoplay policy is not what holds the layer back on this path. The context was created running at 15.3 seconds, before any press, and stayed running. The title press came at 20.1 seconds; the layer's source started at 46.0 seconds, 25.9 seconds after it, on the running context, its envelope's gain first in the chain and the effects bus's two compressors after it. The layer's buffer reads -27.0 decibels RMS and -17.2 peak. The door's sound started at its press, a 1.9-second buffer at -20.7 decibels RMS through the same compressors. Every visit reaches the forming through the title press, the gesture the context's resume listens for when it starts suspended, so no path to the layer runs without a gesture; this run did not exercise a suspended context, since the browser created it running",
    },
    {
      method:
        "The shipped layer rendered offline (computeNoiseSamples at -27 decibels, under the envelope from an 11.0-second onset: a 1.0-second attack, a 1.5-second hold, a 0.4-second release) and scored by the matcher's own functions, findSoundStart's cosine and computeSoundSetResidual, over the octave bands from 31.5 hertz up, the quarter second before the window taken out as the matcher does, the windows 11.0 to 13.6 and 11.0 to 13.9 seconds",
      outcome: InvestigationOutcome.Found,
      result:
        "Aligned to the window's first frame the layer scores 0.518 cosine (its best start 0.544 at 11.2 seconds), and 0.507 over 11.0 to 13.9, leaving 21.7 decibels unexplained after one gain. For comparison the best single bank sound scores 0.798 over 11.0 to 13.6, and the door's pair 0.91 at 3.07 decibels. The window holds the login music in every band, so this is a mixed-audio score with no floor measured, since the music cannot yet be taken out of it. The shipped layer is unchanged: nothing was changed by ear",
    },
    {
      method:
        "The recording's 10.5 to 14.5 seconds and the shipped layer's, both mono at 48 kilohertz, as spectrograms from ffmpeg's showspectrumpic over 20 to 400 hertz on a log axis with a 90-decibel range, read by eye",
      outcome: InvestigationOutcome.Found,
      result:
        "The recording shows two blobs of 60 to 120 hertz, near 11.3 and 11.7 seconds, under the music's broader bass. The layer is one flat band from about 40 to 180 hertz from 11.0 to 13.9 seconds, with its attack visible from 11.0 and no blobs. By eye the layer's band is roughly right and its shape in time is not: the recording's low energy is shaped, the layer's is an envelope",
    },
    {
      method:
        "The extracted login data: every AnimationClip (the eight UI clips and the door's Ani_LogginScene_Door01_Liftting and _Idle) for animation events, and every clip and behaviour for an audio component or a Wwise name (AkEvent, AkBank, AudioSource, AudioClip, PostEvent, SoundEvent)",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "No clip carries an animation event: every m_Events is empty, the lift clip's curves are compressed and not read, and no file names an audio component or a Wwise event. The trigger of the build-up sound is not in the extracted data, so no event id exists to hash (Wwise ids are FNV-1 of the lower-case name) and no bank can be searched from one. Where the trigger sits in the game's compiled scripts or its event table was not searched",
    },
    {
      method:
        "The login music's two extracted pieces (476352662, 104 seconds; 1045584607, 95 seconds) cross-correlated with the recording's 10 to 17 seconds at 4 kilohertz at every offset, normalised, by an FFT over both (a one-off script)",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "The best normalised correlation is 0.060 at 33.5 seconds into the first piece and 0.051 at 6.7 seconds into the second, with the next peaks at 0.044 to 0.058. The recording's music is neither piece at any offset, so the music cannot be subtracted with the extracted files, and no floor for a subtracted residual exists from them",
    },
    {
      method:
        "The public recordings the search turned up, each clipped by genshin:parity recordings clip into the captures folder and read as a contact sheet of frames every five seconds: JbeX36MCels (the final closed beta's login opening, 0 to 150 seconds), ePHvdeOp3-c (PC opening gameplay, 0 to 150 seconds), eVo6eIbCM3w and u04ddJAt7ag (evening and night login, 0 to 90 seconds)",
      outcome: InvestigationOutcome.DeadEnd,
      result:
        "JbeX36MCels is another test build of the scene, watermarked as a test version, with no door in view, so it cannot carry the door sound. ePHvdeOp3-c is the opening cutscene, not the login. The evening and night uploads wait on START GAME for their first 90 seconds and show no door. None of the four holds the door forming, so no second take exists to compare residuals with: the English recording (yt-rBnfA4pXw6U) is the only one",
    },
    {
      method:
        "The game's audio packages under StreamingAssets/AudioAssets, listed by family and size from the installed files (read offline): Minimum.pck, Banks0 to Banks31, Music0 to Music31, Streamed0 to Streamed31, and the voice and other families English(US), Chinese, Japanese, BeyondUGC and MusicGame, against what the earlier searches read",
      outcome: InvestigationOutcome.Found,
      result:
        "Searched before: Minimum.pck and Banks0 to Banks31, 4.8 gigabytes. Not searched: Music0 to Music31 and Streamed0 to Streamed31, 16.8 gigabytes together, against the earlier note's 15.9. The other families hold about 56 gigabytes more: English(US) 18.8 in 178 files, Japanese 17.2, Chinese 14.5, BeyondUGC 4.5 and MusicGame 1.1. A decode of all of it is hours of work, so no search of these was run in this sitting, and the layer's source is not found",
    },
    {
      method:
        "Render the forming layer in a mono OfflineAudioContext at 48 kHz with the full lead. Compare octave amplitudes to the English capture from 11.0 seconds after subtracting the preceding quarter-second's mean power per band. Shift the render half a second each way as timing controls.",
      outcome: InvestigationOutcome.Adopted,
      result:
        "The three synthetic impacts and rolling noise score 0.569 through 13.6 seconds and 0.558 through 13.9, up from 0.518 and 0.507. The first window scores 0.461 early and 0.562 late. The late control has a lower residual, so the timing is provisional. The recording includes music. The mixed-recording prototype still scores higher.",
    },
  ],
  openQuestions: [
    "The shared mixer's low-pass of 20 and high-pass of 15 on Wwise's scale, whose cutoffs sit behind Audiokinetic's documentation's captcha, and the compressor's detector, unpublished, so the browser's own stands in: each measured from a recording whose music is the login's own, or from the cutoff table",
    "The login's other sounds: the clicks on its buttons and the wind, each found as the door's was against a recording that plays it",
    "Whether the door's two sounds are one event of the game's: they start 75 milliseconds apart in the match, which the bank's own events would say",
    "The layer under the door's forming is built as a measured layer under the sound-effects spec, since no bank sound matches it over 11.0 to 13.6 seconds (the best scores 0.798 where the door clears 0.91, and the tail to 13.9 is unsearched): a sound that matched it would replace the built layer, and the music and streamed packages of the next question are where one could be",
    "The music and streamed packages, Music0 to Music31 and Streamed0 to Streamed31, are unsearched: 15.9 GB compressed, with 20,823 sounds that no bank or Minimum.pck holds across the packages the search pattern named. Many of those sounds run for minutes, and each decodes whole to a WAV of about 20 megabytes on average, so a full search would write several hundred gigabytes; a run over 917 of them was stopped before its results were written. A layer that lives in one of those tracks would be missed until a decode that stops after the window searches them",
    "Whether the layer is part of the login music's own track or a transition stinger: the recording's music is not either extracted login piece (normalised correlation 0.060 and 0.051), so the track it plays in is not one of them; the Music and Streamed search above is the step that could name it, not yet run",
  ],
};
