import { SAMPLE_SIZE } from "#src/services/sweeps/ledgerCoverage/constants";
import { formatLedgerSample } from "#src/services/sweeps/ledgerCoverage/formatLedgerSample";
import { getClusterCoverages } from "#src/services/sweeps/ledgerCoverage/getClusterCoverages";
import { getLedgerSample } from "#src/services/sweeps/ledgerCoverage/getLedgerSample";
import { getTouchedLedgerSample } from "#src/services/sweeps/ledgerCoverage/getTouchedLedgerSample";
import { readClusteredStatus } from "#src/services/sweeps/ledgerCoverage/readClusteredStatus";
import { readRangeChangedPaths } from "#src/services/sweeps/ledgerCoverage/readRangeChangedPaths";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// The next sample of the questions, read from the status: every question's open cells, drawn rarest question first.
// Each unit is printed with the questions it is judged for.
// A seed fixes the draw, so a rerun on the same day reads the same units. With `--touched` the draw is instead every
// Open cell a revision range reached, the cells other sessions' commits touched after a sync, and the seed is not read.
await runCommand(
  defineCommand({
    args: {
      seed: {
        default: Temporal.Now.plainDateISO().toString(),
        description: "The seed the draw is ordered by, the day's date by default",
        required: false,
        type: "string",
      },
      touched: {
        description:
          "Draw every open cell whose unit holds a file the revision range changes, e.g. `<base>..<end>`, in place of the seeded sample",
        required: false,
        type: "string",
      },
    },
    meta: {
      description:
        "Print the units the next sample reads, each with the questions it is judged for, or the open cells a revision range touched",
      name: "ai:sweep:sample",
    },
    run: ({ args }) => {
      const { clusters, statuses } = readClusteredStatus();
      const ledgerSamples =
        args.touched === undefined
          ? getLedgerSample(getClusterCoverages(statuses, clusters), args.seed, SAMPLE_SIZE)
          : getTouchedLedgerSample(statuses, clusters, readRangeChangedPaths(args.touched));
      for (const ledgerSample of ledgerSamples) console.info(formatLedgerSample(ledgerSample));
    },
  }),
);
