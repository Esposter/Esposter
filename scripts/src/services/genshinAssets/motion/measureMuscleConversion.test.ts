import type { MuscleRig } from "#src/models/genshinAssets/motion/MuscleConversion";

import { MUSCLE_CHOICES } from "#src/services/genshinAssets/motion/constants";
import { measureMuscleConversion } from "#src/services/genshinAssets/motion/measureMuscleConversion";
import { describe, expect, test } from "vitest";

describe(measureMuscleConversion, () => {
  const RIG: MuscleRig = { bones: {}, humanScale: 1, parents: [], rest: [] };

  test("a conversion given no clip of its fit set fails rather than reporting a zero error", () => {
    expect.hasAssertions();

    expect(() => measureMuscleConversion(RIG, [], MUSCLE_CHOICES)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: fit clips, has no frame in the clips given, of Ani_Avatar_Girl_Standby, Ani_Avatar_Girl_WalkCycle]`,
    );
  });
});
