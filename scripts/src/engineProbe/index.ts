import { probeEngine } from "#src/services/engineProbe/probeEngine";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// `pnpm ai:engine:probe` — the engine's GPU cost per pass on its own test scene, as one line of JSON
await runCommand(
  defineCommand({
    meta: {
      description: "Render the engine's test scene headlessly and print its GPU pass times as JSON",
      name: "ai:engine:probe",
    },
    run: async () => {
      console.info(JSON.stringify(await probeEngine()));
    },
  }),
);
