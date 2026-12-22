import type { PassSample } from "#src/models/renderer/PassSample";

// Each pass's mean milliseconds a frame. A pass drawn several times in a frame is summed within it
export const computePassTimings = (samples: readonly PassSample[]): Record<string, number> => {
  const totalMap = new Map<string, number>();
  const frameSetMap = new Map<string, Set<number>>();
  for (const { frame, label, milliseconds } of samples) {
    totalMap.set(label, (totalMap.get(label) ?? 0) + milliseconds);
    const frameSet = frameSetMap.get(label) ?? new Set<number>();
    frameSet.add(frame);
    frameSetMap.set(label, frameSet);
  }
  return Object.fromEntries(
    Array.from(totalMap, ([label, total]) => [label, total / (frameSetMap.get(label)?.size ?? 1)]),
  );
};
