import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

import { measuredBuildSchema } from "#src/models/imageStudio/MeasuredBuild";
import { DENOISER_REFERENCE_PATH, MEASURE_SCRIPT, VAE_REFERENCE_PATH } from "#src/services/imageStudio/constants";
import { readLastLine } from "#src/services/imageStudio/readLastLine";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { jsonDateParse } from "@esposter/shared";

// One build run in ONNX Runtime on the fixed inputs, measured against the PyTorch reference the measuring steps saved:
// its text encoder and denoiser against the denoiser's reference, its decoder and encoder against the autoencoder's
export const measureConvertBuild = async (buildDirectory: string): Promise<MeasuredBuild> => {
  const denoiserOutput = await runConvertStep(MEASURE_SCRIPT, [
    "build",
    "--build-dir",
    buildDirectory,
    "--reference",
    DENOISER_REFERENCE_PATH,
  ]);
  const vaeOutput = await runConvertStep(MEASURE_SCRIPT, [
    "vae-build",
    "--build-dir",
    buildDirectory,
    "--reference",
    VAE_REFERENCE_PATH,
  ]);
  return measuredBuildSchema.parse({
    ...jsonDateParse<Partial<MeasuredBuild>>(readLastLine(denoiserOutput)),
    ...jsonDateParse<Partial<MeasuredBuild>>(readLastLine(vaeOutput)),
  });
};
