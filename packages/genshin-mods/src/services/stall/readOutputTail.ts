import type { EngineInterface } from "claude-code";

import { OUTPUT_TAIL_BYTES } from "../constants";
import { TAIL_SCRIPT } from "./tailScript";

// The last bytes of a command's output, or undefined when they cannot be read. The end line is the output's last, so
// Its tail is all a judgement needs. A declaration, not an arrow, as the other `$` helpers of the module are
export async function readOutputTail($: EngineInterface, livenessPath: string): Promise<string | undefined> {
  const [outcome] = await Promise.allSettled([
    $.process.run(["node", "--input-type=module", "-e", TAIL_SCRIPT], {
      stdin: JSON.stringify({ bytes: OUTPUT_TAIL_BYTES, path: livenessPath }),
    }),
  ]);
  return outcome.status === "fulfilled" && outcome.value.exitCode === 0 ? outcome.value.stdout : undefined;
}
