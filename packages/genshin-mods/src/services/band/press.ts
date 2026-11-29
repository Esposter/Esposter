import type { EngineInterface } from "claude-code";

import { settlePress } from "./settlePress";

/* oxlint-disable-next-line func-style -- A declaration, not an arrow: the hooks module's bundle follows an imported
   helper that takes `$` only into a function declaration */
export function press($: EngineInterface, action: () => Promise<unknown>): () => void {
  return () => {
    // The press slot is the engine's, and it returns nothing: settlePress settles every outcome itself.
    // oxlint-disable-next-line typescript/no-floating-promises -- the promise is settled inside settlePress
    settlePress($, action);
  };
}
