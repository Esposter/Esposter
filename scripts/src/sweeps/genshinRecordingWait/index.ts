import { readRecordingWaitFindings } from "#src/services/sweeps/genshinRecordingWait/readRecordingWaitFindings";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

await runCommand(
  defineCommand({
    meta: {
      description:
        "Print each provisional value that waits on a recording, or names an owed one, without the References sought list",
      name: "ai:sweep:genshin-recording-wait",
    },
    run: () => {
      for (const finding of readRecordingWaitFindings()) console.info(finding);
    },
  }),
);
