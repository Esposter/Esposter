import type { SpeakerTensors } from "#src/models/SpeakerTensors";
import type { VoiceModel } from "#src/models/VoiceModel";
import type { VoiceModelOptions } from "#src/models/VoiceModelOptions";
import type { VoiceRuntime } from "#src/models/VoiceRuntime";
import type { VoiceTensor } from "#src/models/VoiceTensor";

import {
  GPU_PROVIDER_FAILURE_REGEX,
  MAX_SPEECH_TOKENS_PER_CHARACTER,
  MIN_SPEECH_TOKEN_CEILING,
  VOICE_GPU_DEVICE,
  VOICE_SAMPLE_RATE,
  VOICE_VOCODER_GPU_DEVICE,
} from "#src/services/constants";
import { createVoiceSynthesizer } from "#src/services/runtime/createVoiceSynthesizer";
import { getVoiceDeviceLadder } from "#src/services/runtime/getVoiceDeviceLadder";
import { describe, expect, test, vi } from "vitest";

// The fallbacks walk a ladder of several rungs, so the host's own platform, which may have the CPU alone, is not read
vi.mock(import("#src/services/runtime/getVoiceDeviceLadder"), async (importOriginal) => {
  const { getVoiceDeviceLadder: getOriginalVoiceDeviceLadder } = await importOriginal();
  return { getVoiceDeviceLadder: () => getOriginalVoiceDeviceLadder("linux") };
});

// The runtime's tensor, reduced to the one field the plugin reads
class TestTensor {
  data: BigInt64Array | Float32Array;

  constructor(_type: string, data: BigInt64Array | Float32Array) {
    this.data = data;
  }
}

describe(createVoiceSynthesizer, () => {
  const modelsDirectory = "a";
  const deviceLadder = getVoiceDeviceLadder();
  const text = "a";
  const tensor: VoiceTensor = { data: new Float32Array() };
  const speaker: SpeakerTensors = {
    audio_features: tensor,
    audio_tokens: tensor,
    speaker_embeddings: tensor,
    speaker_features: tensor,
  };
  // A tenth of a second: a burst with a pause after it, which is speech, and a constant near-silence, which is not
  const length = VOICE_SAMPLE_RATE / 10;
  const speech = Float32Array.from({ length }, (_value, index) => (index < length / 2 ? 1 : 0));
  const silence = Float32Array.from({ length }, () => 0.001);
  // The engine as each rung loads it: the rung's vocoder answers every generation with the same waveform, a rung
  // Given an error rejects every generation with it, and a rung with none rejects its load
  const getRuntime = (rungWaveforms: (Error | Float32Array | undefined)[]) => {
    const models = rungWaveforms.map((waveform): VoiceModel => ({
      dispose: vi.fn<VoiceModel["dispose"]>(() => Promise.resolve([])),
      encode_speech: vi.fn<VoiceModel["encode_speech"]>(() => Promise.resolve(speaker)),
      generate: vi.fn<VoiceModel["generate"]>(() =>
        waveform instanceof Error
          ? Promise.reject(waveform)
          : Promise.resolve({ data: waveform ?? new Float32Array() }),
      ),
      sessions: {
        conditional_decoder: {
          run: vi.fn<VoiceModel["sessions"]["conditional_decoder"]["run"]>(() =>
            Promise.resolve({ waveform: { data: new Float32Array() } }),
          ),
        },
      },
    }));
    const from_pretrained = vi.fn<(modelId: string, options: VoiceModelOptions) => Promise<VoiceModel>>(
      (_modelId, { device }) => {
        const rungIndex = deviceLadder.findIndex((rung) => rung.devices === device);
        const model = models[rungIndex];
        return rungWaveforms[rungIndex] && model
          ? Promise.resolve(model)
          : Promise.reject(new Error(`rung ${rungIndex}`));
      },
    );
    const runtime: VoiceRuntime = {
      AutoConfig: { from_pretrained: () => Promise.resolve({}) },
      AutoProcessor: { from_pretrained: () => Promise.resolve(() => Promise.resolve({})) },
      ChatterboxModel: { from_pretrained },
      env: { cacheDir: "" },
      Tensor: TestTensor,
    };
    return { from_pretrained, models, onFallback: vi.fn<(message: string) => void>(), runtime };
  };

  test("moves one rung down when a synthesis is not speech, releases the engine it left, and stays there", async () => {
    expect.hasAssertions();

    const { from_pretrained, models, onFallback, runtime } = getRuntime([silence, speech, speech]);
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory, { onFallback });

    await expect(synthesizer.synthesize(text, speaker)).resolves.toStrictEqual({
      sampleRate: VOICE_SAMPLE_RATE,
      samples: speech,
    });
    expect(synthesizer.device).toBe(deviceLadder[1]?.name);
    expect(models[0]?.dispose).toHaveBeenCalledTimes(1);
    expect(onFallback).toHaveBeenCalledTimes(1);

    await synthesizer.synthesize(text, speaker);

    expect(from_pretrained).toHaveBeenCalledTimes(2);
    expect(models[1]?.generate).toHaveBeenCalledTimes(2);
  });

  test("walks past a rung whose load rejects", async () => {
    expect.hasAssertions();

    const { onFallback, runtime } = getRuntime([undefined, speech, speech]);
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory, { onFallback });

    expect(synthesizer.device).toBe(deviceLadder[1]?.name);
    expect(onFallback).toHaveBeenCalledTimes(1);
  });

  test("starts on the rung named, walking past nothing above it", async () => {
    expect.hasAssertions();

    const rungName = deviceLadder[1]?.name ?? "";
    const { from_pretrained, onFallback, runtime } = getRuntime([speech, speech, speech]);
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory, { onFallback, rungName });

    expect(synthesizer.device).toBe(rungName);
    expect(from_pretrained).toHaveBeenCalledTimes(1);
    expect(onFallback).toHaveBeenCalledTimes(0);
  });

  test.each([
    ["the floor for a short text", text, MIN_SPEECH_TOKEN_CEILING],
    [
      "in proportion to a long text",
      text.repeat(MIN_SPEECH_TOKEN_CEILING),
      text.length * MIN_SPEECH_TOKEN_CEILING * MAX_SPEECH_TOKENS_PER_CHARACTER,
    ],
  ])("caps the generation at %s", async (_case, spoken, ceiling) => {
    expect.hasAssertions();

    const { models, runtime } = getRuntime([speech, speech, speech]);
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory);
    await synthesizer.synthesize(spoken, speaker);

    expect(models[0]?.generate).toHaveBeenCalledExactlyOnceWith({ ...speaker, max_new_tokens: ceiling });
  });

  test("moves one rung down when the GPU provider fails a synthesis, and releases the engine it left", async () => {
    expect.hasAssertions();

    const failure = new Error(`providers/${VOICE_GPU_DEVICE}`);
    const { models, onFallback, runtime } = getRuntime([failure, speech, speech]);
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory, { onFallback });

    await expect(synthesizer.synthesize(text, speaker)).resolves.toStrictEqual({
      sampleRate: VOICE_SAMPLE_RATE,
      samples: speech,
    });
    expect(GPU_PROVIDER_FAILURE_REGEX.test(String(failure))).toBe(true);
    expect(GPU_PROVIDER_FAILURE_REGEX.test(`providers\\${VOICE_VOCODER_GPU_DEVICE}\\DmlExecutionProvider`)).toBe(true);
    expect(synthesizer.device).toBe(deviceLadder[1]?.name);
    expect(models[0]?.dispose).toHaveBeenCalledTimes(1);
    expect(onFallback).toHaveBeenCalledTimes(1);
  });

  test("synthesizes nothing, on the rung it is on, when any other provider fails a synthesis", async () => {
    expect.hasAssertions();

    const { models, onFallback, runtime } = getRuntime([new Error(" "), speech, speech]);
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory, { onFallback });

    await expect(synthesizer.synthesize(text, speaker)).resolves.toBeUndefined();
    expect(synthesizer.device).toBe(deviceLadder[0]?.name);
    expect(models[0]?.dispose).toHaveBeenCalledTimes(0);
    expect(onFallback).toHaveBeenCalledTimes(1);
  });

  test("synthesizes nothing when the last rung returns silence too", async () => {
    expect.hasAssertions();

    const { onFallback, runtime } = getRuntime(deviceLadder.map(() => silence));
    const synthesizer = await createVoiceSynthesizer(runtime, modelsDirectory, { onFallback });

    await expect(synthesizer.synthesize(text, speaker)).resolves.toBeUndefined();
    expect(onFallback).toHaveBeenCalledTimes(deviceLadder.length);
  });
});
