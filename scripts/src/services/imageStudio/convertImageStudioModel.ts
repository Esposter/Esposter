import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";
import type { ConvertReport } from "#src/models/imageStudio/ConvertReport";

import { checkSnapshotLicence } from "#src/services/imageStudio/checkSnapshotLicence";
import {
  BUILD_BITS,
  FP32_DIRECTORY,
  MEASURE_DIRECTORY,
  MODEL_DIRECTORY,
  MODEL_NOTICES_DIRECTORY,
} from "#src/services/imageStudio/constants";
import { exportFp32Graphs } from "#src/services/imageStudio/exportFp32Graphs";
import { getBuildDirectory } from "#src/services/imageStudio/getBuildDirectory";
import { measureConvertBuild } from "#src/services/imageStudio/measureConvertBuild";
import { measureFp32Graphs } from "#src/services/imageStudio/measureFp32Graphs";
import { quantizeConvertBuildWithTokenizer } from "#src/services/imageStudio/quantizeConvertBuildWithTokenizer";
import { readBuildBytes } from "#src/services/imageStudio/readBuildBytes";
import { removeConversionLeftovers } from "#src/services/imageStudio/removeConversionLeftovers";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { selectBuild } from "#src/services/imageStudio/selectBuild";
import { stageImageStudioModel } from "#src/services/imageStudio/stageImageStudioModel";
import { mkdir } from "node:fs/promises";

// Exports the three graphs in fp32 and measures them against the PyTorch reference, then builds each weight width.
// Each build is measured against that reference. The smallest one under the bar is staged as the model to publish.
// What the run made is then deleted. A step an earlier run finished is not made again unless the run is fresh.
// A run a low-memory stop killed carries on from the step it was in.
export const convertImageStudioModel = async (snapshot: string, isFresh: boolean): Promise<ConvertReport> => {
  const licence = await checkSnapshotLicence(snapshot);
  await mkdir(FP32_DIRECTORY, { recursive: true });
  await exportFp32Graphs(snapshot, isFresh);
  const exported = await measureFp32Graphs(snapshot, isFresh);

  const builds: ConvertBuild[] = [];
  /* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one build at a time, since each export
     needs about 28 GB */
  for (const bits of BUILD_BITS) {
    const buildDirectory = getBuildDirectory(bits);
    await runUnfinishedStep(buildDirectory, isFresh, () =>
      quantizeConvertBuildWithTokenizer(snapshot, buildDirectory, bits),
    );
    const measured = await measureConvertBuild(buildDirectory);
    builds.push({ bits, bytes: await readBuildBytes(buildDirectory), ...measured });
  }
  // oxlint-enable sequential-loops/no-await-in-loop
  const selected = selectBuild(builds);
  // A run that selects nothing keeps everything, since its exports are what the next attempt starts from
  if (selected) {
    await stageImageStudioModel(getBuildDirectory(selected.bits), MODEL_NOTICES_DIRECTORY, MODEL_DIRECTORY);
    await removeConversionLeftovers([
      FP32_DIRECTORY,
      MEASURE_DIRECTORY,
      ...BUILD_BITS.map((bits) => getBuildDirectory(bits)),
    ]);
  }
  return { builds, exported, licence, selected };
};
