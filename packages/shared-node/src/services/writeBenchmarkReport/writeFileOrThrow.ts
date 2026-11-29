import { getResultAsync, InvalidOperationError, noop, Operation } from "@esposter/shared";
import { writeFile } from "node:fs/promises";

export const writeFileOrThrow = (path: string, contents: string): Promise<void> =>
  getResultAsync(() => writeFile(path, contents)).match(noop, (error) => {
    throw new InvalidOperationError(Operation.Create, path, error.message);
  });
