import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getRecordingWaits } from "#src/services/sweeps/genshinRecordingWait/getRecordingWaits";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The genshin-parity ledger's Scope: where a provisional value and the clip it waits on are commented.
const GENSHIN_PARITY_SCOPE = [
  "packages/genshin-interface",
  "packages/genshin-world",
  "scripts/src/services/genshinAssets",
  "scripts/src/services/genshinParity",
  "scripts/src/models/genshinParity",
];

// One `path:line: phrase` per wait or owed name in a source file of the scope. Markdown is not read.
// A changelog keeps the names it shipped under.
export const readRecordingWaitFindings = (): string[] =>
  readSweepFilePaths(...GENSHIN_PARITY_SCOPE)
    .filter((path) => /\.(?:css|ts|vue)$/u.test(path))
    .flatMap((path) =>
      getRecordingWaits(readFileSync(join(REPOSITORY_ROOT, path), "utf8")).map((finding) => `${path}:${finding}`),
    );
