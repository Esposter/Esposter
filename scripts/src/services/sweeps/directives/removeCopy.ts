import { CENSUS_COPY_NAME } from "#src/services/sweeps/directives/constants";
import { readLinkPaths } from "#src/services/sweeps/directives/readLinkPaths";
import { removeLink } from "#src/services/sweeps/directives/removeLink";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { rmSync } from "node:fs";

// Every link in the copy is removed by itself before the folder is.
// So the recursive removal never enters a folder a link names.
// A link that survives its own removal stops the removal rather than reach what it points at.
export const removeCopy = (base: string): void => {
  for (const linkPath of readLinkPaths(base)) removeLink(linkPath);
  if (readLinkPaths(base).length > 0)
    throw new InvalidOperationError(
      Operation.Delete,
      CENSUS_COPY_NAME,
      "a link survived its removal, so the copy is kept",
    );
  rmSync(base, { force: true, recursive: true });
};
