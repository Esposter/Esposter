import { getStepMarker } from "#src/services/imageStudio/getStepMarker";
import { existsSync } from "node:fs";
import { rm, writeFile } from "node:fs/promises";

// A conversion step whose output an earlier run finished is not run again. The finished run is told by a marker file
// Beside the output, written only after the step's scripts exit 0, so an output a killed run left half-written has no
// Marker and is made again. A fresh run ignores the markers and makes everything over
export const runUnfinishedStep = async (
  output: string,
  isFresh: boolean,
  run: () => Promise<unknown>,
): Promise<void> => {
  const marker = getStepMarker(output);
  if (!isFresh && existsSync(marker)) return;

  await rm(marker, { force: true });
  await run();
  await writeFile(marker, "");
};
