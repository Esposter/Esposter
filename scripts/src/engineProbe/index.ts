import { probeEngine } from "#src/services/engineProbe/probeEngine";
import { runCommand } from "#src/services/timing/runCommand";
import { getResultAsync } from "@esposter/shared";
import { defineCommand } from "citty";

// `pnpm ai:engine:probe` — the engine's GPU cost per pass on its own test scene, as one line of JSON
await runCommand(
  defineCommand({
    meta: {
      description: "Render the engine's test scene headlessly and print its GPU pass times as JSON",
      name: "ai:engine:probe",
    },
    run: async () => {
      const result = await getResultAsync(probeEngine).match(
        (report) => report,
        (error) => ({ error: error.message }),
      );
      console.info(JSON.stringify(result));
      if ("error" in result) process.exitCode = 1;
    },
  }),
);
