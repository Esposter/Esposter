import type { PcmClip } from "#src/models/PcmClip";

import { VOICE_SAMPLE_RATE } from "#src/services/constants";
import { describe } from "vitest";

// A tenth of a second of voice, each sample the value its index is given
export const createVoiceClip = (getSample: (index: number) => number): PcmClip => ({
  sampleRate: VOICE_SAMPLE_RATE,
  samples: Float32Array.from({ length: VOICE_SAMPLE_RATE / 10 }, (_value, index) => getSample(index)),
});

describe.todo("createVoiceClip");
