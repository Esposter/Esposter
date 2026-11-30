import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getMotionTokenFindings } from "#src/services/sweeps/motionTokens/getMotionTokenFindings";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Each finding as `path:line  text`, the shape the sweep prints, so a reader reads each one the same way
export const readMotionTokenFindings = (): string[] =>
  readSweepFilePaths("apps/web/app/*.vue").flatMap((path) => {
    const text = readFileSync(resolve(REPOSITORY_ROOT, path), "utf8");
    return getMotionTokenFindings(text).map(({ line, text: finding }) => `${path}:${line}  ${finding}`);
  });
