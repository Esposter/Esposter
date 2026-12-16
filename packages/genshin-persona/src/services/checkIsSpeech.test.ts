import { checkIsSpeech } from "#src/services/checkIsSpeech";
import { VOICE_SAMPLE_RATE } from "#src/services/constants";
import { createVoiceClip } from "#src/services/createVoiceClip.test";
import { describe, expect, test } from "vitest";

describe(checkIsSpeech, () => {
  // A tenth of a second, half of it for the burst
  test.each([
    {
      clip: createVoiceClip((index) => (index < VOICE_SAMPLE_RATE / 20 ? 1 : 0)),
      expected: true,
      name: "a burst with a pause after it",
    },
    { clip: createVoiceClip(() => 0.001), expected: false, name: "a constant near-silence" },
    { clip: createVoiceClip(() => 1), expected: false, name: "a full-scale constant with no pause" },
  ])("$name", ({ clip, expected }) => {
    expect.hasAssertions();

    expect(checkIsSpeech(clip)).toBe(expected);
  });
});
