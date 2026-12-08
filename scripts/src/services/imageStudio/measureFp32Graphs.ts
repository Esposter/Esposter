import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

import {
  DENOISER_REFERENCE_PATH,
  FP32_DIRECTORY,
  MAX_RELATIVE_DIFFERENCE,
  MEASURE_DIRECTORY,
  MEASURE_SCRIPT,
  REFERENCE_PATH,
  TEXT_ENCODER_CONFIG_RELATIVE_PATH,
  TEXT_ENCODER_RELATIVE_PATH,
  TEXT_REFERENCE_PATH,
  TOKENIZER_RELATIVE_PATH,
  UNET_RELATIVE_PATH,
  VAE_CONFIG_RELATIVE_PATH,
  VAE_RELATIVE_PATH,
} from "#src/services/imageStudio/constants";
import { measureConvertBuild } from "#src/services/imageStudio/measureConvertBuild";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

// Makes the PyTorch reference component by component, then measures the fp32 graphs against it. A graph that measures
// Over the bar is not built from, so the conversion stops before any quantization
export const measureFp32Graphs = async (snapshot: string, isFresh: boolean): Promise<MeasuredBuild> => {
  await mkdir(MEASURE_DIRECTORY, { recursive: true });
  await runUnfinishedStep(TEXT_REFERENCE_PATH, isFresh, () =>
    runConvertStep(MEASURE_SCRIPT, [
      "text-reference",
      "--checkpoint",
      join(snapshot, TEXT_ENCODER_RELATIVE_PATH),
      "--config",
      join(snapshot, TEXT_ENCODER_CONFIG_RELATIVE_PATH),
      "--tokenizer",
      join(snapshot, TOKENIZER_RELATIVE_PATH),
      "--out",
      TEXT_REFERENCE_PATH,
    ]),
  );
  await runUnfinishedStep(DENOISER_REFERENCE_PATH, isFresh, () =>
    runConvertStep(MEASURE_SCRIPT, [
      "denoiser-reference",
      "--checkpoint",
      join(snapshot, UNET_RELATIVE_PATH),
      "--reference",
      TEXT_REFERENCE_PATH,
      "--out",
      DENOISER_REFERENCE_PATH,
    ]),
  );
  await runUnfinishedStep(REFERENCE_PATH, isFresh, () =>
    runConvertStep(MEASURE_SCRIPT, [
      "decoder-reference",
      "--checkpoint",
      join(snapshot, VAE_RELATIVE_PATH),
      "--config",
      join(snapshot, VAE_CONFIG_RELATIVE_PATH),
      "--reference",
      DENOISER_REFERENCE_PATH,
      "--out",
      REFERENCE_PATH,
    ]),
  );

  const measured = await measureConvertBuild(FP32_DIRECTORY);
  const worst = Math.max(
    measured.decoderMaxRelativeDifference,
    measured.denoiserMaxRelativeDifference,
    measured.textEncoderMaxRelativeDifference,
  );
  if (worst >= MAX_RELATIVE_DIFFERENCE)
    throw new InvalidOperationError(Operation.Update, FP32_DIRECTORY, "exports measure over the bar against PyTorch");
  return measured;
};
