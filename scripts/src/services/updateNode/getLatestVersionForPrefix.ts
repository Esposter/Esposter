import { compareVersionBase } from "#src/services/shared/compareVersionBase";
import { getVersionParts } from "#src/services/shared/getVersionParts";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { InvalidOperationError, Operation } from "@esposter/shared";

/**
 * Highest stable version in `versions` whose `major.minor.patch` matches every segment of `prefix` (e.g. `26`, `26.4`),
 * or the highest stable version overall when there is no `prefix`.
 */
export const getLatestVersionForPrefix = (versions: string[], prefix?: string): string => {
  const segments = prefix === undefined ? [] : parseNumbers(prefix.replaceAll(".", ","), "prefix");
  const matching = versions
    .filter((version) => {
      const { major, minor, patch, prerelease } = getVersionParts(version);
      if (prerelease) return false;
      const base = [major, minor, patch];
      return segments.every((segment, index) => base[index] === segment);
    })
    .toSorted(compareVersionBase);
  const latest = matching.at(-1);
  if (!latest)
    throw new InvalidOperationError(
      Operation.Read,
      getLatestVersionForPrefix.name,
      `No published version found for prefix ${prefix ?? "(none)"}`,
    );

  return latest;
};
