import { InvalidOperationError, Operation } from "@esposter/shared";
import { z } from "zod";

// Three's pass draws both the filled scene and the outline geometry.
const SCENE_PASS = "Outline Pass";
const sceneReading = z.object({
  frames: z.object({ [SCENE_PASS]: z.int().positive() }),
  median: z.object({ [SCENE_PASS]: z.number().nonnegative() }),
  messages: z.array(z.string()),
  outlines: z.boolean(),
  tier: z.string(),
  timedFrames: z.int().positive(),
});

export const compareOutlineTimings = async (
  tier: string,
  outlinesFirst: boolean,
  draw: (enabled: boolean) => Promise<Record<string, unknown>>,
) => {
  const measure = async (enabled: boolean) => {
    const result = await draw(enabled);
    if (typeof result.error === "string") throw new InvalidOperationError(Operation.Read, tier, result.error);
    const reading = sceneReading.parse(result);
    if (reading.tier !== tier || reading.outlines !== enabled || reading.frames[SCENE_PASS] !== reading.timedFrames)
      throw new InvalidOperationError(Operation.Read, tier, "Incomplete or mismatched outline measurement");
    return { medianMs: reading.median[SCENE_PASS], messages: reading.messages, outlines: enabled };
  };
  // Reverse the order so a steady change in GPU clock or load biases the two differences in opposite directions.
  const pair = async (first: boolean) => {
    const start = await measure(first);
    const end = await measure(!first);
    const deltaMs = first ? start.medianMs - end.medianMs : end.medianMs - start.medianMs;
    return { deltaMs, runs: [start, end] };
  };
  const forward = await pair(outlinesFirst);
  const reverse = await pair(!outlinesFirst);
  return { outlineCostMs: (forward.deltaMs + reverse.deltaMs) / 2, pairs: [forward, reverse], tier };
};
