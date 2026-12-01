import type { PersonaStatus } from "../types";

import { parseJsonObject } from "../src/services/parseJsonObject";
import { checkIsPersonaStatus } from "./checkIsPersonaStatus";

// The status script's stdout as the shape it prints, or `undefined` for text that is JSON but not that shape. Text that
// Is not JSON at all throws, which the caller settles
export const readPersonaStatus = (stdout: string): PersonaStatus | undefined => {
  const status = parseJsonObject(stdout);
  return checkIsPersonaStatus(status) ? status : undefined;
};
