import type { SpeakerEmbedder } from "#src/models/voiceMatch/SpeakerEmbedder";

import {
  MAX_EMBEDDED_SECONDS,
  MODEL_SAMPLE_RATE,
  MODELS_DIRECTORY,
  SPEAKER_MODEL_ID,
} from "#src/services/voiceMatch/constants";
import { normalizeVector } from "#src/services/voiceMatch/normalizeVector";
import { AutoProcessor, env, WavLMForXVector } from "@huggingface/transformers";

// A speaker-verification encoder in process: one utterance in, one unit vector out, and the cosine between two of
// Them is the field's timbre score. The model is fetched once into the work directory and read from there after
export const createSpeakerEmbedder = async (): Promise<SpeakerEmbedder> => {
  env.cacheDir = MODELS_DIRECTORY;
  const processor = await AutoProcessor.from_pretrained(SPEAKER_MODEL_ID);
  const model = await WavLMForXVector.from_pretrained(SPEAKER_MODEL_ID);

  return async (samples) => {
    const inputs = await processor(samples.subarray(0, MODEL_SAMPLE_RATE * MAX_EMBEDDED_SECONDS));
    const { embeddings } = await model(inputs);
    /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the model's output is typed any by the
       library, and its data is the Float32Array the model returns */
    const vector = new Float32Array(embeddings.data as Float32Array);
    return normalizeVector(vector);
  };
};
