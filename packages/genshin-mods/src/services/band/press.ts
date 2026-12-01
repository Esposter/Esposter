import type { EngineInterface } from "claude-code";

import { runDetached } from "../runDetached";
import { settlePress } from "./settlePress";

export function press($: EngineInterface, action: () => Promise<unknown>): () => void {
  return () => {
    // The press slot is the engine's, and it returns nothing: settlePress settles every outcome itself.
    runDetached(() => settlePress($, action));
  };
}
