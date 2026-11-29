import type { BarrelLines } from "#src/models/precheck/BarrelLines";

import { readBarrelLines } from "#src/services/precheck/readBarrelLines";
import { BARREL_FILE, COMPONENTS_DIRECTORY } from "@esposter/configuration/constants";
import { join } from "node:path";

// The export lines of a source directory's two barrels, the source barrel and the component barrel under it
export const readSourceBarrels = (sourceDirectory: string): BarrelLines => ({
  components: readBarrelLines(join(sourceDirectory, COMPONENTS_DIRECTORY, BARREL_FILE)),
  source: readBarrelLines(join(sourceDirectory, BARREL_FILE)),
});
