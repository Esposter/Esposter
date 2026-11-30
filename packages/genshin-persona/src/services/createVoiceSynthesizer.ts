/* oxlint-disable no-await-in-loop -- Retry: a rung is tried only because the one above it failed or went silent */
import type { LoadedVoiceModel } from "#src/models/LoadedVoiceModel";
import type { VoiceDeviceRung } from "#src/models/VoiceDeviceRung";
import type { VoiceRuntime } from "#src/models/VoiceRuntime";
import type { VoiceSynthesizer } from "#src/models/VoiceSynthesizer";
import type { VoiceSynthesizerOptions } from "#src/models/VoiceSynthesizerOptions";

import { checkIsSpeech } from "#src/services/checkIsSpeech";
import {
  GPU_PROVIDER_FAILURE_REGEX,
  MAX_SPEECH_TOKENS_PER_CHARACTER,
  MIN_SPEECH_TOKEN_CEILING,
  VOICE_MODEL_ARCHITECTURE,
  VOICE_MODEL_DTYPE,
  VOICE_MODEL_ID,
  VOICE_SAMPLE_RATE,
} from "#src/services/constants";
import { deleteSupersededModels } from "#src/services/deleteSupersededModels";
import { getVoiceDeviceLadder } from "#src/services/getVoiceDeviceLadder";

// The engine on the first rung of the device ladder that loads, from the rung named; a synthesis that is not speech,
// Or one the GPU provider fails, reloads one rung down and runs again, since a provider can load a graph and still run
// It wrong without a word, and can lose its device with one
export const createVoiceSynthesizer = async (
  { AutoConfig, AutoProcessor, ChatterboxModel, env, Tensor }: VoiceRuntime,
  modelsDirectory: string,
  { onFallback, onProgress, rungName = "" }: VoiceSynthesizerOptions = {},
): Promise<VoiceSynthesizer> => {
  env.cacheDir = modelsDirectory;
  deleteSupersededModels(modelsDirectory);
  // The checkpoint's configuration names no architecture, and the runtime's progress tracker resolves the files to
  // Expect from one; named here, it expects the engine's four sessions rather than a single model file
  const modelConfiguration = await AutoConfig.from_pretrained(VOICE_MODEL_ID);
  modelConfiguration.architectures = [VOICE_MODEL_ARCHITECTURE];
  const loadRung = ({ devices }: VoiceDeviceRung) =>
    ChatterboxModel.from_pretrained(VOICE_MODEL_ID, {
      config: modelConfiguration,
      device: devices,
      dtype: VOICE_MODEL_DTYPE,
      progress_callback: onProgress,
    });
  // The bottom rung's rejection is the load's, with the reason the runtime gives
  const load = async (firstRung: VoiceDeviceRung, firstRungsBelow: VoiceDeviceRung[]): Promise<LoadedVoiceModel> => {
    let rung = firstRung;
    let rungsBelow = firstRungsBelow;
    for (;;) {
      const [nextRung, ...rungsBelowNext] = rungsBelow;
      if (!nextRung) return { model: await loadRung(rung), rung, rungsBelow };

      const [outcome] = await Promise.allSettled([Promise.try(loadRung, rung)]);
      if (outcome?.status === "fulfilled") return { model: outcome.value, rung, rungsBelow };

      onFallback?.(`${rung.name} did not load the engine: ${String(outcome?.reason)}`);
      rung = nextRung;
      rungsBelow = rungsBelowNext;
    }
  };
  const deviceLadder = getVoiceDeviceLadder();
  const startIndex = Math.max(
    deviceLadder.findIndex((rung) => rung.name === rungName),
    0,
  );
  const [startRung = deviceLadder[0], ...lowerRungs] = deviceLadder.slice(startIndex);
  let loaded = await load(startRung, lowerRungs);
  const processor = await AutoProcessor.from_pretrained(VOICE_MODEL_ID);
  // One rung down, or false from the bottom rung
  const stepDown = async (failure: string) => {
    const [nextRung, ...rungsBelowNext] = loaded.rungsBelow;
    if (!nextRung) {
      onFallback?.(`${loaded.rung.name} ${failure}, and no device rung is left below it`);
      return false;
    }

    onFallback?.(`${loaded.rung.name} ${failure}; the engine moves one rung down`);
    // A provider that lost its device may not release what it held; the rung below loads either way
    await Promise.allSettled([Promise.try(() => loaded.model.dispose())]);
    loaded = await load(nextRung, rungsBelowNext);
    return true;
  };

  return {
    get device() {
      return loaded.rung.name;
    },
    encodeReference: ({ samples }) => loaded.model.encode_speech(new Tensor("float32", samples, [1, samples.length])),
    synthesize: async (text, speaker) => {
      const inputs = await processor(text);
      for (;;) {
        // Read per attempt: a step down replaces `loaded`, and the retry generates on the rung below
        const { model } = loaded;
        const [outcome] = await Promise.allSettled([
          Promise.try(() =>
            model.generate({
              ...inputs,
              ...speaker,
              max_new_tokens: Math.max(MIN_SPEECH_TOKEN_CEILING, text.length * MAX_SPEECH_TOKENS_PER_CHARACTER),
            }),
          ),
        ]);
        if (outcome?.status === "rejected") {
          const reason = String(outcome.reason);
          // The bottom rung runs nothing on the GPU, so a failure the GPU provider raises always has a rung below
          if (GPU_PROVIDER_FAILURE_REGEX.test(reason) && (await stepDown("failed on the GPU"))) continue;

          onFallback?.(`${loaded.rung.name} did not read the line: ${reason}`);
          return undefined;
        }

        const clip = { sampleRate: VOICE_SAMPLE_RATE, samples: Float32Array.from(outcome.value.data, Number) };
        if (checkIsSpeech(clip)) return clip;
        if (!(await stepDown("synthesized silence"))) return undefined;
      }
    },
  };
};
