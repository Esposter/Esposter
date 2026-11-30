import type { Recorder } from "#src/models/realtime/Recorder";

import { checkIsStatement } from "#src/services/realtime/checkIsStatement";
import { recordStatement } from "#src/services/realtime/recordStatement";

// A builder is not a query until its last step, so a builder a method returns is wrapped too, and the query its next
// Step returns is recorded in turn. Anything else is returned as it is
export const recordResult = (
  result: unknown,
  recorder: Recorder,
  recordContainer: <T extends object>(container: T, recorder: Recorder) => T,
): unknown => {
  if (checkIsStatement(result)) return recordStatement(result, recorder);
  if (typeof result === "object" && result !== null && !(result instanceof Promise) && !Array.isArray(result))
    return recordContainer(result, recorder);
  return result;
};
