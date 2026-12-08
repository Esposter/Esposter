import type { ExportedMuscleClip } from "#src/models/genshinAssets/motion/ExportedMuscleClip";
import type { MuscleClip } from "#src/models/genshinAssets/motion/MuscleConversion";

import { FLOAT_LAYOUT } from "#src/services/genshinAssets/motion/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFile } from "node:fs/promises";

// The clips of a `clips` export, each with its float curves in the stored order. The float curves are the Animator's.
// Their property names are attribute numbers rather than positions, so the layout is read by position
export const readMuscleClips = async (path: string): Promise<MuscleClip[]> =>
  parseMachineJson<ExportedMuscleClip[]>(await readFile(path, "utf8")).map(({ curves, duration, name }) => {
    const floats = curves.filter(({ type }) => type === "Animator").map(({ samples }) => samples);
    if (floats.length !== FLOAT_LAYOUT.floatCount)
      throw new InvalidOperationError(
        Operation.Read,
        name,
        `has ${floats.length} float curves, not ${FLOAT_LAYOUT.floatCount}`,
      );
    return { duration, floats, frames: floats[0]?.length ?? 0, name };
  });
