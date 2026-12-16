import type { Instrument } from "#src/models/audio/Instrument";
import type { Music } from "#src/models/audio/Music";
import type { MusicPlayer } from "#src/models/audio/MusicPlayer";

import { collectMusicNotes } from "#src/audio/collectMusicNotes";
import { collectMusicSegments } from "#src/audio/collectMusicSegments";
import { MUSIC_LOOKAHEAD_SECONDS, MUSIC_SCHEDULE_INTERVAL_MS } from "#src/audio/constants";
import { createInstrumentWave } from "#src/audio/createInstrumentWave";
import { createNoiseBuffer } from "#src/audio/createNoiseBuffer";
import { scheduleMusicExpression } from "#src/audio/scheduleMusicExpression";
import { scheduleMusicNote } from "#src/audio/scheduleMusicNote";

// A piece of music played live from the start of its playlist: every half second, the notes due within the next two
// Seconds of the audio clock are scheduled. A timer delayed past that window skips missed attacks. A context still
// Suspended holds its clock, so the music starts from its beginning once the context resumes. Each time a segment
// Plays, its notes play through a gain of their own carrying its expression, so a note ringing on past its
// Segment's end keeps the level it ended at, then through its volume in the game's mix, and every segment's gain feeds
// One output, which `stop` disconnects, silencing whatever is scheduled. A voice's recordings play from
// `recordingBufferMap`, decoded by file beforehand
export const createMusicPlayer = (
  context: AudioContext,
  music: Music,
  recordingBufferMap: ReadonlyMap<string, AudioBuffer>,
  destination: AudioNode = context.destination,
): MusicPlayer => {
  let output: GainNode | undefined;
  const instrumentWaveMap = new Map<Instrument, PeriodicWave>();
  const getWave = (instrument: Instrument) => {
    let wave = instrumentWaveMap.get(instrument);
    if (!wave) {
      wave = createInstrumentWave(context, instrument);
      instrumentWaveMap.set(instrument, wave);
    }
    return wave;
  };
  const instrumentSoundMap = new Map<
    Instrument,
    Map<number, { noiseBuffer?: AudioBuffer | undefined; wave: PeriodicWave }>
  >();
  const getSound = (instrument: Instrument, voiceIndex: number) => {
    let sounds = instrumentSoundMap.get(instrument);
    if (!sounds) {
      sounds = new Map();
      instrumentSoundMap.set(instrument, sounds);
    }
    let sound = sounds.get(voiceIndex);
    if (!sound) {
      sound = { noiseBuffer: createNoiseBuffer(context, instrument.noiseBands, voiceIndex), wave: getWave(instrument) };
      sounds.set(voiceIndex, sound);
    }
    return sound;
  };
  let origin = 0;
  let scheduledUntil = 0;
  // The gain of each segment still being scheduled, by its start in the playlist
  let startSegmentOutputMap = new Map<number, GainNode>();
  let timer: ReturnType<typeof setInterval> | undefined;
  const stop = (): void => {
    clearInterval(timer);
    timer = undefined;
    output?.disconnect();
    output = undefined;
    startSegmentOutputMap.clear();
  };
  const schedule = (elapsed = context.currentTime - origin): void => {
    if (!output) return;
    const until = elapsed + MUSIC_LOOKAHEAD_SECONDS;
    // A suspended context holds its clock. Keep the pending window intact until the clock advances.
    if (until <= scheduledUntil) return;
    // Web Audio starts every overdue source immediately. Resume on the beat after a background tab wakes.
    const from = Math.max(scheduledUntil, elapsed);
    const nextStartSegmentOutputMap = new Map<number, GainNode>();
    for (const scheduledSegment of collectMusicSegments(music, from, until)) {
      let segmentOutput = startSegmentOutputMap.get(scheduledSegment.start);
      if (!segmentOutput) {
        segmentOutput = new GainNode(context);
        scheduleMusicExpression(
          segmentOutput.gain,
          scheduledSegment.segment.expression,
          origin + scheduledSegment.start,
        );
        segmentOutput
          .connect(new GainNode(context, { gain: 10 ** (scheduledSegment.segment.volume / 20) }))
          .connect(output);
      }
      nextStartSegmentOutputMap.set(scheduledSegment.start, segmentOutput);
      for (const { note, time, voice, voiceIndex } of collectMusicNotes(scheduledSegment, from, until)) {
        const sound = getSound(voice.instrument, voiceIndex);
        scheduleMusicNote(
          context,
          segmentOutput,
          sound.wave,
          sound.noiseBuffer,
          voice.instrument,
          note,
          origin + time,
          recordingBufferMap,
        );
      }
    }
    startSegmentOutputMap = nextStartSegmentOutputMap;
    scheduledUntil = until;
  };
  return {
    start: () => {
      stop();
      // Building the opening waves and noise buffers can take longer than a note's attack on a running context.
      // Prepare only instruments due in the first window before choosing the playlist's origin.
      for (const scheduledSegment of collectMusicSegments(music, 0, MUSIC_LOOKAHEAD_SECONDS))
        for (const { voice, voiceIndex } of collectMusicNotes(scheduledSegment, 0, MUSIC_LOOKAHEAD_SECONDS))
          getSound(voice.instrument, voiceIndex);
      // Sources already scheduled on the previous output may still be ringing when playback starts again.
      output = new GainNode(context);
      output.connect(destination);
      origin = context.currentTime;
      scheduledUntil = 0;
      schedule(0);
      timer = setInterval(schedule, MUSIC_SCHEDULE_INTERVAL_MS);
    },
    stop,
  };
};
