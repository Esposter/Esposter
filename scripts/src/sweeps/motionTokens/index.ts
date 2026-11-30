import { readMotionTokenFindings } from "#src/services/sweeps/motionTokens/readMotionTokenFindings";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// Prints rather than exits non-zero, like the other sweep scans: a hit is a transition or an animation whose timing
// Is not in the library's motion unit, and the ledger carries what is left to read.
await runCommand(
  defineCommand({
    meta: {
      description: "Print each transition or animation in the app's components whose timing is not in the motion unit",
      name: "ai:sweep:motion-tokens",
    },
    run: () => {
      for (const finding of readMotionTokenFindings()) console.info(finding);
    },
  }),
);
