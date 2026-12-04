import type { MeshSample } from "#src/models/genshinAssets/fit/MeshSample";
import type { Vector } from "#src/models/shared/Vector";

// A reader of the sample nearest a point, over a k-d tree of the samples' points built once: each read walks the one
// Path its point falls on and the branches that could still hold a nearer sample, rather than every sample. It reads
// The sample a scan of the samples in order reads, the first where two are as near, and no sample where there are none
export const createNearestSampleFinder = (
  samples: readonly MeshSample[],
): ((point: Readonly<Vector>) => { distance: number; nearest?: MeshSample | undefined }) => {
  // The samples' indices, each range of them holding a subtree: its median at the middle, the samples before it on its
  // Axis no further along than it and the samples after it no nearer
  const indices = Int32Array.from(samples.keys());
  const getCoordinate = (index: number, axis: number): number => samples[index]?.point[axis] ?? 0;
  const build = (start: number, end: number, depth: number): void => {
    if (end - start < 2) return;
    const axis = depth % 3;
    indices.set(
      indices
        .subarray(start, end)
        .toSorted((firstIndex, secondIndex) => getCoordinate(firstIndex, axis) - getCoordinate(secondIndex, axis)),
      start,
    );
    const middle = (start + end) >> 1;
    build(start, middle, depth + 1);
    build(middle + 1, end, depth + 1);
  };
  build(0, indices.length, 0);
  return (point) => {
    let nearestIndex = -1;
    let nearestSquaredDistance = Infinity;
    const search = (start: number, end: number, depth: number): void => {
      if (start >= end) return;
      const middle = (start + end) >> 1;
      const index = indices[middle] ?? 0;
      const samplePoint = samples[index]?.point ?? point;
      const squaredDistance =
        (samplePoint[0] - point[0]) ** 2 + (samplePoint[1] - point[1]) ** 2 + (samplePoint[2] - point[2]) ** 2;
      if (
        squaredDistance < nearestSquaredDistance ||
        (squaredDistance === nearestSquaredDistance && index < nearestIndex)
      ) {
        nearestIndex = index;
        nearestSquaredDistance = squaredDistance;
      }
      const axis = depth % 3;
      const offset = (point[axis] ?? 0) - (samplePoint[axis] ?? 0);
      const [nearStart, nearEnd, farStart, farEnd] =
        offset < 0 ? [start, middle, middle + 1, end] : [middle + 1, end, start, middle];
      search(nearStart, nearEnd, depth + 1);
      // The far side holds nothing nearer than the plane, and a sample as near as the nearest may still come first
      if (offset ** 2 <= nearestSquaredDistance) search(farStart, farEnd, depth + 1);
    };
    search(0, indices.length, 0);
    return { distance: Math.sqrt(nearestSquaredDistance), nearest: samples[nearestIndex] };
  };
};
