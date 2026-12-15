import {
  LOGIN_DOOR_FORMING_ATTACK_MS,
  LOGIN_DOOR_FORMING_HOLD_MS,
  LOGIN_DOOR_FORMING_LEAD_MS,
  LOGIN_DOOR_FORMING_LEVEL_DECIBELS,
  LOGIN_DOOR_FORMING_ONSET_DECIBELS,
  LOGIN_DOOR_FORMING_RELEASE_MS,
} from "#src/services/login/constants";
import { takeOne } from "@esposter/shared";
import { MUSIC_NOISE_BAND_CENTRES } from "genshin-engine";

// Fade in over one low cycle to avoid a step when the glide starts partway through the rise.
const FADE_SECONDS = 1 / takeOne(MUSIC_NOISE_BAND_CENTRES, 0);
const ONSET_GAIN = 10 ** ((LOGIN_DOOR_FORMING_ONSET_DECIBELS - LOGIN_DOOR_FORMING_LEVEL_DECIBELS) / 20);
// A triangle's RMS is its peak divided by sqrt(3). Let the knock peak 3 dB above the rumble in power.
const IMPACT_PEAK = Math.sqrt(6) * 10 ** (LOGIN_DOOR_FORMING_LEVEL_DECIBELS / 20);
const IMPACT_SECONDS = 0.35;

export const scheduleLoginDoorForming = (
  context: BaseAudioContext,
  sfxBus: AudioNode,
  formingNoise: AudioBuffer | undefined,
  contact: AudioBuffer | undefined,
  leftMs: number,
): AudioBufferSourceNode => {
  const source = new AudioBufferSourceNode(context, { buffer: formingNoise ?? null, loop: true });
  const envelope = new GainNode(context, { gain: 0 });
  source.connect(envelope).connect(sfxBus);
  // Anchor both the loop and the envelope to the rise. Even a zero lead leaves time for the fade.
  const now = context.currentTime;
  const elapsed = (LOGIN_DOOR_FORMING_LEAD_MS - leftMs) / 1000;
  const startedAt = now - elapsed;
  const attackEnd = startedAt + LOGIN_DOOR_FORMING_ATTACK_MS / 1000;
  const holdEnd = attackEnd + LOGIN_DOOR_FORMING_HOLD_MS / 1000;
  const end = holdEnd + LOGIN_DOOR_FORMING_RELEASE_MS / 1000;
  const attackShare = elapsed / (LOGIN_DOOR_FORMING_ATTACK_MS / 1000 - FADE_SECONDS);
  // A short knock before the lift, one as it starts and one as the pieces settle. A late start skips
  // Missed accents. The bed carries the tail through the hand-off to the loading screen.
  const rise = now + leftMs / 1000;
  // Reuse the air loop at different offsets for the swell and each short contact above a knock.
  if (contact) {
    const air = new AudioBufferSourceNode(context, { buffer: contact, loop: true });
    const lift = new GainNode(context, { gain: 0 });
    air.connect(lift).connect(envelope);
    const crest = rise + IMPACT_SECONDS;
    const airPeak = IMPACT_PEAK / 6;
    lift.gain
      .setValueAtTime((airPeak * elapsed) / (crest - startedAt), now)
      .linearRampToValueAtTime(airPeak, crest)
      .exponentialRampToValueAtTime(IMPACT_PEAK / 64, end);
    air.start(now, elapsed + IMPACT_SECONDS);
    air.stop(end);
  }
  for (const at of [rise - 0.5, rise, rise + 0.4]) {
    if (at < now) continue;
    // A falling resonance gives each impact a distinct attack above the sustained noise.
    const knock = new OscillatorNode(context, { type: "triangle" });
    const impact = new GainNode(context, { gain: 0 });
    knock.connect(impact).connect(sfxBus);
    knock.frequency.setValueAtTime(140, at).exponentialRampToValueAtTime(48, at + 0.15);
    impact.gain
      .setValueAtTime(0, at)
      .linearRampToValueAtTime(IMPACT_PEAK, at + FADE_SECONDS)
      .exponentialRampToValueAtTime(IMPACT_PEAK * 0.01, at + 0.3)
      .linearRampToValueAtTime(0, at + IMPACT_SECONDS);
    knock.start(at);
    knock.stop(at + IMPACT_SECONDS);
    if (contact) {
      const grit = new AudioBufferSourceNode(context, { buffer: contact, loop: true });
      const burst = new GainNode(context, { gain: 0 });
      grit.connect(burst).connect(sfxBus);
      burst.gain
        .setValueAtTime(0, at)
        .linearRampToValueAtTime(IMPACT_PEAK / 4, at + FADE_SECONDS / 4)
        .exponentialRampToValueAtTime(IMPACT_PEAK / 400, at + IMPACT_SECONDS / 2)
        .linearRampToValueAtTime(0, at + IMPACT_SECONDS);
      grit.start(at, at - startedAt);
      grit.stop(at + IMPACT_SECONDS);
    }
  }
  envelope.gain
    .setValueAtTime(0, now)
    .linearRampToValueAtTime(ONSET_GAIN + (1 - ONSET_GAIN) * attackShare, now + FADE_SECONDS)
    .linearRampToValueAtTime(1, attackEnd)
    .setValueAtTime(1, holdEnd)
    .linearRampToValueAtTime(0, end);
  source.start(now, elapsed);
  source.stop(end);
  return source;
};
