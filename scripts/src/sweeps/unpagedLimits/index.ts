import { readUnpagedLimits } from "#src/services/sweeps/unpagedLimits/readUnpagedLimits";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// Prints rather than exits non-zero: a capped read is a finding only when the pagination design does not name it as its
// Exemption, and that is the pass's reading of each line, not the scan's (`.agents/ledgers/pagination.md`).
await runCommand(
  defineCommand({
    meta: {
      description:
        "Print each capped read in the routers or the pagination service that is neither a keyset page, a single row nor the rate limiter",
      name: "ai:sweep:unpaged-limits",
    },
    run: () => {
      for (const line of readUnpagedLimits()) console.info(line);
    },
  }),
);
