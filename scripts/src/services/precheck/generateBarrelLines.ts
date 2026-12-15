import type { BarrelLines } from "#src/models/precheck/BarrelLines";
import type { ExportsGeneration } from "@esposter/configuration";

import { readSourceBarrels } from "#src/services/precheck/readSourceBarrels";
import { SOURCE_DIRECTORY_NAME } from "@esposter/configuration/constants";
import { generateExports } from "@esposter/configuration/generate-exports";
import { withFinalizer } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { cpSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const SOURCE_FILE_REGEX = /\.(?:ts|vue)$/u;
// The barrels the generator writes for a package, computed over a copy of its source so the committed barrels are never
// Written. The copy keeps the modules and their exports, which is all the generator reads, and is removed either way.
// The generator is read from this checkout's source rather than the built package, so a configuration change is checked
// Before its build runs, against the generator that change wrote
export const generateBarrelLines = (
  sourceDirectory: string,
  exportsGeneration: ExportsGeneration,
  excludedPaths: string[],
): BarrelLines => {
  const copyDirectory = createTempDirectorySync("precheck-barrel-");
  return withFinalizer(
    () => {
      cpSync(sourceDirectory, join(copyDirectory, SOURCE_DIRECTORY_NAME), {
        filter: (source) => statSync(source).isDirectory() || SOURCE_FILE_REGEX.test(source),
        recursive: true,
      });
      generateExports(copyDirectory, exportsGeneration, excludedPaths);
      return readSourceBarrels(join(copyDirectory, SOURCE_DIRECTORY_NAME));
    },
    () => {
      rmSync(copyDirectory, { force: true, recursive: true });
    },
  );
};
