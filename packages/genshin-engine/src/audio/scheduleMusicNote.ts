import type { Instrument } from "#src/models/audio/Instrument";
import type { MusicNote } from "#src/models/audio/MusicNote";

import { A4_FREQUENCY, A4_PITCH, MUSIC_NOISE_SHARED_BAND_CENTRE, RELEASE_TIME_CONSTANTS } from "#src/audio/constants";
import { scheduleMusicRecording } from "#src/audio/scheduleMusicRecording";

// Let the recorded transient lead when both layers start at their peak. The login comparison keeps
// The synthetic layer 11 dB down for these notes. A missing recording leaves the oscillator at full level.
const INSTANT_ATTACK_SHARE = 10 ** (-11 / 20);

// One note played at a time on the audio clock: an oscillator over its instrument's waveform at the note's pitch as
// The instrument tunes it, and its instrument's noise, where it has any, from where the clock stands in its looped
// Buffer, through a gain following the instrument's envelope. The envelope's value at the note's end is worked out
// Rather than held by `cancelAndHoldAtTime`, which Firefox lacks, so the release starts from where the decay had
// Reached
export const scheduleMusicNote = (
  context: BaseAudioContext,
  destination: AudioNode,
  wave: PeriodicWave,
  noiseBuffer: AudioBuffer | undefined,
  instrument: Instrument,
  note: MusicNote,
  time: number,
  recordingBufferMap: ReadonlyMap<string, AudioBuffer>,
): void => {
  const { attack, decay, level, release, sustain, tuning } = instrument;
  const { duration, pitch, start, velocity } = note;
  if (duration <= 0) return;
  const isLayered = scheduleMusicRecording(context, destination, recordingBufferMap, instrument, note, time);
  const peak = level * velocity * (isLayered && attack === 0 ? INSTANT_ATTACK_SHARE : 1);
  const end = time + duration;
  const oscillator = new OscillatorNode(context, {
    frequency: A4_FREQUENCY * 2 ** ((pitch + tuning - A4_PITCH) / 12),
    periodicWave: wave,
  });
  const gain = new GainNode(context, { gain: 0 });
  // A ramp ending at its start can leave the following decay starting at zero on some audio frames.
  gain.gain.setValueAtTime(attack === 0 ? peak : 0, time);
  if (duration <= attack) gain.gain.linearRampToValueAtTime((peak * duration) / attack, end);
  else {
    if (attack > 0) gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.setTargetAtTime(peak * sustain, time + attack, decay);
    gain.gain.setValueAtTime(peak * (sustain + (1 - sustain) * Math.exp(-(duration - attack) / decay)), end);
  }
  gain.gain.setTargetAtTime(0, end, release);
  oscillator.connect(gain).connect(destination);
  oscillator.addEventListener("ended", () => {
    gain.disconnect();
  });
  oscillator.start(time);
  oscillator.stop(end + release * RELEASE_TIME_CONSTANTS);
  if (!noiseBuffer) return;
  const noiseSource = new AudioBufferSourceNode(context, { buffer: noiseBuffer, loop: true });
  noiseSource.connect(gain);
  // Start on the first whole frame of the note. Derive the offset from segment time so a restart or a
  // Different playlist origin cannot change the texture. Fractional reads filter the highest octave.
  const { length, sampleRate } = noiseBuffer;
  // Spread recorded pitches across one eighth of a bass cycle. Higher bands decorrelate while the shared
  // Low band stays within 45 degrees. The golden ratio avoids locking octaves together.
  const phase = (pitch * ((Math.sqrt(5) - 1) / 2)) % 1;
  const offset = isLayered ? Math.round((phase * sampleRate) / (8 * MUSIC_NOISE_SHARED_BAND_CENTRE)) : 0;
  noiseSource.start(
    Math.ceil(time * sampleRate) / sampleRate,
    ((Math.ceil(start * sampleRate) + offset) % length) / sampleRate,
  );
  noiseSource.stop(end + release * RELEASE_TIME_CONSTANTS);
};
