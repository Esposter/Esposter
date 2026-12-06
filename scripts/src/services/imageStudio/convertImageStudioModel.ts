import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";
import type { ConvertReport } from "#src/models/imageStudio/ConvertReport";

import { checkSnapshotLicence } from "#src/services/imageStudio/checkSnapshotLicence";
import {
  BUILD_BITS,
  BUILDS_DIRECTORY,
  CONVERT_CAP_BYTES,
  DECODER_DIRECTORY,
  DENOISER_DIRECTORY,
  MEASURE_DIRECTORY,
  MEASURE_SCRIPT,
  REFERENCE_PATH,
  TEXT_ENCODER_DIRECTORY,
  TEXT_REFERENCE_PATH,
  WORK_DIRECTORY,
} from "#src/services/imageStudio/constants";
import { measureConvertBuild } from "#src/services/imageStudio/measureConvertBuild";
import { quantizeConvertBuild } from "#src/services/imageStudio/quantizeConvertBuild";
import { readBuildBytes } from "#src/services/imageStudio/readBuildBytes";
import { removeConversionLeftovers } from "#src/services/imageStudio/removeConversionLeftovers";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { selectBuild } from "#src/services/imageStudio/selectBuild";
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const getBuildDirectory = (bits: number) => join(BUILDS_DIRECTORY, `int${bits}`);
// Exports the three components in fp32, takes the PyTorch reference on fixed inputs, then builds each weight width.
// Each build is measured against that reference, and the report names the smallest one that measures under the bar.
// Publishing takes that build, and the rest of what the run made is deleted once it is selected. A step an earlier run
// Finished is not made again unless the run is fresh, so a run a low-memory stop killed carries on from the step it was
// In.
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
  if (selected)
    await removeConversionLeftovers(
      WORK_DIRECTORY,
      BUILD_BITS.map((bits) => getBuildDirectory(bits)),
      getBuildDirectory(selected.bits),
    );
  return { builds, licence, selected };
};
