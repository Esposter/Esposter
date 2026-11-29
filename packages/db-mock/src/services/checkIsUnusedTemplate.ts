import { TEMPLATE_UNUSED_MILLISECONDS } from "#src/services/constants";
import { statSync } from "node:fs";

export const checkIsUnusedTemplate = (path: string): boolean => {
  const modifiedMilliseconds = statSync(path, { throwIfNoEntry: false })?.mtimeMs;
  return modifiedMilliseconds !== undefined && Date.now() - modifiedMilliseconds > TEMPLATE_UNUSED_MILLISECONDS;
};
