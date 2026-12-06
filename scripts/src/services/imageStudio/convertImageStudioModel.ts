import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";
import type { ConvertReport } from "#src/models/imageStudio/ConvertReport";

import { checkSnapshotLicence } from "#src/services/imageStudio/checkSnapshotLicence";
import {
  BUILD_BITS,
  CONVERT_CAP_BYTES,
  DECODER_DIRECTORY,
  DENOISER_DIRECTORY,
  MEASURE_DIRECTORY,
  MEASURE_SCRIPT,
  MODEL_DIRECTORY,
  MODEL_NOTICES_DIRECTORY,
  REFERENCE_PATH,
  TEXT_ENCODER_DIRECTORY,
  TEXT_REFERENCE_PATH,
} from "#src/services/imageStudio/constants";
import { getBuildDirectory } from "#src/services/imageStudio/getBuildDirectory";
import { measureConvertBuild } from "#src/services/imageStudio/measureConvertBuild";
import { quantizeConvertBuild } from "#src/services/imageStudio/quantizeConvertBuild";
import { readBuildBytes } from "#src/services/imageStudio/readBuildBytes";
import { removeConversionLeftovers } from "#src/services/imageStudio/removeConversionLeftovers";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { selectBuild } from "#src/services/imageStudio/selectBuild";
import { stageImageStudioModel } from "#src/services/imageStudio/stageImageStudioModel";
import { writeLoraSlots } from "#src/services/imageStudio/writeLoraSlots";
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

// Exports the three components in fp32, takes the PyTorch reference on fixed inputs, then builds each weight width.
// Each build is measured against that reference. The smallest one under the bar is staged as the model to publish, with
// The page's LoRA slot list written from it, and what the run made is then deleted. A step an earlier run finished is
// Not made again unless the run is fresh, so a run a low-memory stop killed carries on from the step it was in
export const convertImageStudioModel = async (snapshot: string, isFresh: boolean): Promise<ConvertReport> => {
  const licence = await checkSnapshotLicence(snapshot);
  await mkdir(MEASURE_DIRECTORY, { recursive: true });

  const capArguments = ["--cap-bytes", String(CONVERT_CAP_BYTES)];
  // Each PyTorch run is its own process: the encoder and the denoiser each take most of the machine's memory at fp32
  await runUnfinishedStep(DENOISER_DIRECTORY, isFresh, () =>
    runConvertStep("exportDenoiser.py", ["--snapshot", snapshot, "--out-dir", DENOISER_DIRECTORY]),
  );
  await runUnfinishedStep(TEXT_ENCODER_DIRECTORY, isFresh, () =>
    runConvertStep("exportTextEncoder.py", [
      "--snapshot",
      snapshot,
      "--out-dir",
      TEXT_ENCODER_DIRECTORY,
      ...capArguments,
    ]),
  );
  await runUnfinishedStep(DECODER_DIRECTORY, isFresh, () =>
    runConvertStep("exportDecoder.py", ["--snapshot", snapshot, "--out-dir", DECODER_DIRECTORY]),
  );

  await runUnfinishedStep(TEXT_REFERENCE_PATH, isFresh, () =>
    runConvertStep(MEASURE_SCRIPT, ["text-reference", "--snapshot", snapshot, "--out", TEXT_REFERENCE_PATH]),
  );
  await runUnfinishedStep(REFERENCE_PATH, isFresh, () =>
    runConvertStep(MEASURE_SCRIPT, [
      "denoiser-reference",
      "--snapshot",
      snapshot,
      "--reference",
      TEXT_REFERENCE_PATH,
      "--out",
      REFERENCE_PATH,
    ]),
  );

  const builds: ConvertBuild[] = [];
  /* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one build at a time, since each export
     needs about 28 GB */
  for (const bits of BUILD_BITS) {
    const buildDirectory = getBuildDirectory(bits);
    await runUnfinishedStep(buildDirectory, isFresh, () => quantizeConvertBuild(buildDirectory, bits));
    // The page reads the tokenizer from beside the graphs, so a build is complete only with it
    await copyFile(join(snapshot, "tokenizer", "tokenizer.json"), join(buildDirectory, "tokenizer.json"));
    const measured = await measureConvertBuild(buildDirectory);
    builds.push({ bits, bytes: await readBuildBytes(buildDirectory), ...measured });
  }
  // oxlint-enable sequential-loops/no-await-in-loop
  const selected = selectBuild(builds);
  // A run that selects nothing keeps everything, since its exports are what the next attempt starts from
  if (selected) {
    await stageImageStudioModel(getBuildDirectory(selected.bits), MODEL_NOTICES_DIRECTORY, MODEL_DIRECTORY);
    await writeLoraSlots(MODEL_DIRECTORY);
    await removeConversionLeftovers([
      DENOISER_DIRECTORY,
      TEXT_ENCODER_DIRECTORY,
      DECODER_DIRECTORY,
      MEASURE_DIRECTORY,
      ...BUILD_BITS.map((bits) => getBuildDirectory(bits)),
    ]);
  }
  return { builds, licence, selected };
};
