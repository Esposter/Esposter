import type { EngineInterface } from "claude-code";

import { settlePress } from "./settlePress";

export function press($: EngineInterface, action: () => Promise<unknown>): () => void {
  return () => {
    // The press slot is the engine's, and it returns nothing: settlePress settles every outcome itself.
    // oxlint-disable-next-line typescript/no-floating-promises -- limit: the promise is settled inside settlePress
    settlePress($, action);
  };
}
