import { readFile } from "node:fs/promises";

import { checkIsNotFound } from "../../../../packages/shared-node/src/services/checkIsNotFound.ts";

// A reported file may be gone by the time it is read, and a file that is gone holds no tokens, so it is read as empty.
// Any other failure fails the template
export const readContents = async (path: string) => {
  const [outcome] = await Promise.allSettled([Promise.try(() => readFile(path, "utf8"))]);
  if (outcome.status === "fulfilled") return outcome.value;
  else if (checkIsNotFound(outcome.reason)) return "";
  else throw outcome.reason;
};
