import type { PersonaSpinner } from "../types";

import { parseJsonObject } from "../src/services/parseJsonObject";
import { checkIsPersonaSpinner } from "./checkIsPersonaSpinner";

// The spinner script's stdout as the shape it prints, or `undefined` for text that is JSON but not that shape. Text
// That is not JSON at all throws, which the caller settles
export const readPersonaSpinner = (stdout: string): PersonaSpinner | undefined => {
  const spinner = parseJsonObject(stdout);
  return checkIsPersonaSpinner(spinner) ? spinner : undefined;
};
