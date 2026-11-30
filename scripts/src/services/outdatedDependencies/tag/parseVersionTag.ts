import type { VersionTag } from "#src/models/outdatedDependencies/tag/VersionTag";

import { parseNumbers } from "#src/services/shared/parseNumbers";

const VERSION_TAG_REGEX = /^(?<prefix>\D*)(?<release>\d+(?:\.\d+)*)(?<suffix>-.+)?$/u;

// Undefined for a tag that names no version — a codename, `latest` — which the publisher can repoint at anything
export const parseVersionTag = (tag: string): undefined | VersionTag => {
  const groups = VERSION_TAG_REGEX.exec(tag)?.groups;
  return groups?.release === undefined
    ? undefined
    : {
        prefix: groups.prefix ?? "",
        release: parseNumbers(groups.release.replaceAll(".", ","), "release"),
        suffix: groups.suffix ?? "",
      };
};
