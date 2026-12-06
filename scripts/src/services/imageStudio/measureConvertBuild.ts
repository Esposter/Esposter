import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

import { measuredBuildSchema } from "#src/models/imageStudio/MeasuredBuild";
import { MEASURE_SCRIPT, REFERENCE_PATH } from "#src/services/imageStudio/constants";
import { readLastLine } from "#src/services/imageStudio/readLastLine";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { jsonDateParse } from "@esposter/shared";

// One build run in ONNX Runtime on the fixed inputs, measured against the PyTorch reference the measuring step saved
export const measureConvertBuild = async (buildDirectory: string): Promise<MeasuredBuild> => {
  const output = await runConvertStep(MEASURE_SCRIPT, [
    "build",
    "--build-dir",
    buildDirectory,
    "--reference",
    REFERENCE_PATH,
  ]);
  return measuredBuildSchema.parse(jsonDateParse(readLastLine(output)));
};
