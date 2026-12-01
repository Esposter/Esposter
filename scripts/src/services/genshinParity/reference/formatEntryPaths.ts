import type { ReferenceEntryPath } from "#src/models/genshinParity/reference/ReferenceEntryPath";

import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";

// Each file named by its id and its repository path, since a file name alone is the same for every variant of a screen
export const formatEntryPaths = (paths: ReferenceEntryPath[]): string =>
  paths
    .map(({ id, path }) => `${id}: ${toRepositoryPath(path)}`)
    .toSorted()
    .join(", ") || "none";
