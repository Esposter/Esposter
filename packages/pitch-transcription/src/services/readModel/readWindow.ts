import type { ModelReadings } from "#src/models/ModelReadings";
import type { InferenceSession, Tensor } from "onnxruntime-common";

import { ANNOTATIONS_SEMITONES, FRAMES_TENSOR, INPUT_TENSOR, ONSETS_TENSOR } from "#src/constants";
import { readOutput } from "#src/services/readModel/readOutput";

// One window run, its frame and onset readings trimmed to the frames still wanted
export const readWindow = async (
  session: Pick<InferenceSession, "run">,
  window: Tensor,
  remainingFrames: number,
): Promise<ModelReadings> => {
  const outputs = await session.run({ [INPUT_TENSOR]: window }, [FRAMES_TENSOR, ONSETS_TENSOR]);
  const [frames, onsets] = await Promise.all([
    readOutput(outputs, FRAMES_TENSOR, ANNOTATIONS_SEMITONES),
    readOutput(outputs, ONSETS_TENSOR, ANNOTATIONS_SEMITONES),
  ]);
  return { frames: frames.slice(0, remainingFrames), onsets: onsets.slice(0, remainingFrames) };
};
