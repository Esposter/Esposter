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
  REFERENCE_PATH,
  TEXT_ENCODER_DIRECTORY,
  TEXT_REFERENCE_PATH,
} from "#src/services/imageStudio/constants";
import { measureConvertBuild } from "#src/services/imageStudio/measureConvertBuild";
import { quantizeConvertBuild } from "#src/services/imageStudio/quantizeConvertBuild";
import { readBuildBytes } from "#src/services/imageStudio/readBuildBytes";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { selectBuild } from "#src/services/imageStudio/selectBuild";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

// Exports the three components in fp32, takes the PyTorch reference on fixed inputs, then builds each weight width.
// Each build is measured against that reference, and the report names the smallest one that measures under the bar.
// Publishing takes that build.
export const convertImageStudioModel = async (snapshot: string): Promise<ConvertReport> => {
  const licence = await checkSnapshotLicence(snapshot);
  await mkdir(MEASURE_DIRECTORY, { recursive: true });

  const capArguments = ["--cap-bytes", String(CONVERT_CAP_BYTES)];
  // Each PyTorch run is its own process: the encoder and the denoiser each take most of the machine's memory at fp32
  await runConvertStep("exportDenoiser.py", ["--snapshot", snapshot, "--out-dir", DENOISER_DIRECTORY]);
  await runConvertStep("exportTextEncoder.py", [
    "--snapshot",
    snapshot,
    "--out-dir",
    TEXT_ENCODER_DIRECTORY,
    ...capArguments,
  ]);
  await runConvertStep("exportDecoder.py", ["--snapshot", snapshot, "--out-dir", DECODER_DIRECTORY]);

  await runConvertStep("measure.py", ["text-reference", "--snapshot", snapshot, "--out", TEXT_REFERENCE_PATH]);
  await runConvertStep("measure.py", [
    "denoiser-reference",
    "--snapshot",
    snapshot,
    "--reference",
    TEXT_REFERENCE_PATH,
    "--out",
    REFERENCE_PATH,
  ]);

  const builds: ConvertBuild[] = [];
  // The builds run one at a time: each export needs about 28 GB, so two together do not fit in memory
  // oxlint-disable no-await-in-loop -- Bounded concurrency: one build at a time, since each export needs about 28 GB
  for (const bits of BUILD_BITS) {
    const buildDirectory = join(BUILDS_DIRECTORY, `int${bits}`);
    await quantizeConvertBuild(buildDirectory, bits);
    const measured = await measureConvertBuild(buildDirectory);
    builds.push({ bits, bytes: await readBuildBytes(buildDirectory), ...measured });
  }
  // oxlint-enable no-await-in-loop
  return { builds, licence, selected: selectBuild(builds) };
};
