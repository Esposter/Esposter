import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { formatCensusReport } from "#src/services/sweeps/directives/formatCensusReport";
import { readDirectiveCensus } from "#src/services/sweeps/directives/readDirectiveCensus";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// Prints the census of the committed tree and writes nothing. A failed run throws before any count is printed.
await runCommand(
  defineCommand({
    meta: {
      description:
        "Print the directive census: directives by rule, findings without them, repeated reasons and off rules",
      name: "ai:sweep:directives",
    },
    run: () => {
      for (const line of formatCensusReport(readDirectiveCensus(REPOSITORY_ROOT))) console.info(line);
    },
  }),
);
