import { probeEngine } from "#src/services/engineProbe/probeEngine";
import { runCommand } from "#src/services/timing/runCommand";
import { getResultAsync } from "@esposter/shared";
import { defineCommand } from "citty";

// `pnpm ai:engine:probe` — the engine's GPU cost per pass on its own test scene, as one line of JSON
await runCommand(
  defineCommand({
    args: {
      "compare-outlines": {
        default: false,
        description: "Measure the scene with and without outlines in both orders",
        type: "boolean",
      },
      outlines: { default: true, description: "Draw toon outlines on the boxes and props", type: "boolean" },
      tier: { description: "Quality tier (Low, Medium, High or all). Defaults to High.", type: "string" },
    },
    meta: {
      description: "Render the engine's test scene headlessly and print its GPU pass times as JSON",
      name: "ai:engine:probe",
    },
    run: async ({ args }) => {
      const result = await getResultAsync(() => probeEngine(args.outlines, args.tier, args["compare-outlines"])).match(
        (report) => report,
        (error) => ({ error: error.message }),
      );
      console.info(JSON.stringify(result));
      if ("error" in result) process.exitCode = 1;
    },
  }),
);
