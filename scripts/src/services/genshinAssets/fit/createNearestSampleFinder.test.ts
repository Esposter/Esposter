import type { MeshSample } from "#src/models/genshinAssets/fit/MeshSample";
import type { Vector } from "#src/models/shared/Vector";

import { createNearestSampleFinder } from "#src/services/genshinAssets/fit/createNearestSampleFinder";
import { findNearest } from "#src/services/genshinAssets/shared/findNearest";
import { createSeededRandom } from "genshin-engine";
import { describe, expect, test } from "vitest";

const toSample = (point: Vector, face: number): MeshSample => ({ face, normal: [0, 1, 0], point, weights: [1, 0, 0] });

describe(createNearestSampleFinder, () => {
  test("reads no sample at an infinite distance where there are none", () => {
    expect.hasAssertions();

    expect(createNearestSampleFinder([])([0, 0, 0])).toStrictEqual({ distance: Infinity, nearest: undefined });
  });

  test("reads the sample a scan reads, the first where two are as near", () => {
    expect.hasAssertions();

    const random = createSeededRandom(0);
    // A lattice a tenth apart repeats every coordinate, so many samples are exactly as near as one another
    const samples = Array.from({ length: 500 }, (_value, face) =>
      toSample([Math.floor(random() * 8) / 10, Math.floor(random() * 8) / 10, Math.floor(random() * 8) / 10], face),
    );
    const findNearestSample = createNearestSampleFinder(samples);

    for (let query = 0; query < 200; query++) {
      const point: Vector = [random(), random(), random()];
      const scanned = findNearest(
        samples,
        ({ point: samplePoint }) =>
          (samplePoint[0] - point[0]) ** 2 + (samplePoint[1] - point[1]) ** 2 + (samplePoint[2] - point[2]) ** 2,
      );

      expect(findNearestSample(point).nearest).toBe(scanned);
    }
  });
});
