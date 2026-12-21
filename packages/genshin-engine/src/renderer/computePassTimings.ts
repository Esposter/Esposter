// Each pass's mean milliseconds a frame. A query's uid ends in the frame it ran in, and a pass drawn several times in a
// Frame, as each shadow cascade is, is summed within it. A uid the GPU gave no time for is left out
export const computePassTimings = (
  passLabelMap: ReadonlyMap<string, string>,
  readMilliseconds: (uid: string) => number | undefined,
): Record<string, number> => {
  const totalMap = new Map<string, number>();
  const frameSetMap = new Map<string, Set<string>>();
  for (const [uid, label] of passLabelMap) {
    const milliseconds = readMilliseconds(uid);
    if (milliseconds === undefined) continue;
    totalMap.set(label, (totalMap.get(label) ?? 0) + milliseconds);
    const frameSet = frameSetMap.get(label) ?? new Set<string>();
    frameSet.add(uid.slice(uid.lastIndexOf(":") + 1));
    frameSetMap.set(label, frameSet);
  }
  return Object.fromEntries(
    Array.from(totalMap, ([label, total]) => [label, total / (frameSetMap.get(label)?.size ?? 1)]),
  );
};
