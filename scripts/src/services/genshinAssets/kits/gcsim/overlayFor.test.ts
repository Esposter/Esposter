import type { KitOverlay } from "#src/models/shared/KitOverlay";

import { KitSource } from "#src/models/genshinAssets/kits/KitSource";
import { describe } from "vitest";

// A kit overlay holding one gcsim area at the given path, cited by a line of the given Go file
export const overlayFor = (path: string, fileName: string, line: number): KitOverlay => ({
  [path]: { file: fileName, line, source: KitSource.Gcsim, value: { angle: 2 * Math.PI, height: 2, radius: 4 } },
});

describe.todo("overlayFor");
