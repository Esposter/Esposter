import { getStepMarker } from "#src/services/imageStudio/getStepMarker";
import { rm } from "node:fs/promises";

// Once the selected build is staged, the fp32 exports and the builds are tens of gigabytes nothing reads again. Each
// Goes with its finished marker, so a later run makes it over rather than skipping a step whose output is gone
export const removeConversionLeftovers = async (outputs: readonly string[]): Promise<void> => {
  await Promise.all(
    outputs
      .flatMap((output) => [output, getStepMarker(output)])
      .map((path) => rm(path, { force: true, recursive: true })),
  );
};
