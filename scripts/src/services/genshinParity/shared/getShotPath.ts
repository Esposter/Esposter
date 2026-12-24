import { SHOTS_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { join } from "node:path";

// Where a still is written, by its name: a comparison's our side by its reference's id, which a probe reads back
export const getShotPath = (name: string): string => join(SHOTS_DIRECTORY, `${name}.png`);
