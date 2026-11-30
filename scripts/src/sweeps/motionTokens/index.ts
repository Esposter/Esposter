import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getMotionTokenFindings } from "#src/services/sweeps/motionTokens/getMotionTokenFindings";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Prints rather than exits non-zero, like the other sweep scans: a hit is a transition or an animation whose timing
// Is not in the library's motion unit, and the ledger carries what is left to read.
await runCommand(
  defineCommand({
    meta: {
      description: "Print each transition or animation in the app's components whose timing is not in the motion unit",
      name: "ai:sweep:motion-tokens",
    },
    run: () => {
      for (const path of readSweepFilePaths("apps/web/app/*.vue")) {
        const text = readFileSync(resolve(REPOSITORY_ROOT, path), "utf8");
        for (const { line, text: finding } of getMotionTokenFindings(text)) console.info(`${path}:${line}  ${finding}`);
      }
    },
  }),
);
