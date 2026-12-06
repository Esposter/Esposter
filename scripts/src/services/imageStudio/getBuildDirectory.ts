import { BUILDS_DIRECTORY } from "#src/services/imageStudio/constants";
import { join } from "node:path";

export const getBuildDirectory = (bits: number): string => join(BUILDS_DIRECTORY, `int${bits}`);
