import type { UnpublishedPackage } from "#src/models/releaseSync/UnpublishedPackage";
import type { PackageManifest } from "@esposter/configuration";

import { REGISTRY_CONCURRENCY } from "#src/services/outdatedDependencies/registry/constants";
import { LERNA_FILE } from "#src/services/package/new/constants";
import { checkIsVersionPublished } from "#src/services/releaseSync/checkIsVersionPublished";
import { PACKAGE_JSON_FILENAME } from "#src/services/shared/constants";
import { forEachConcurrently } from "#src/services/shared/forEachConcurrently";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readWorkspacePackageDirectories } from "#src/services/shared/readWorkspacePackageDirectories";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The public workspace members whose version the registry does not hold, by name. Lerna runs in fixed mode, so every
// Member is released at the one version `lerna.json` holds, which before a release is bumped is the last release's. A
// Member npm lacks at it is a name no release has published yet: the nightly would publish the others and stop on it
export const readUnpublishedPackages = async (root: string): Promise<UnpublishedPackage[]> => {
  const { version } = parseMachineJson<{ version: string }>(readFileSync(resolve(root, LERNA_FILE), "utf8"));
  const publicNames: string[] = [];
  for (const directory of readWorkspacePackageDirectories(root)) {
    const { name, private: isPrivate } = parseMachineJson<PackageManifest>(
      readFileSync(resolve(root, directory, PACKAGE_JSON_FILENAME), "utf8"),
    );
    if (!isPrivate && name !== undefined) publicNames.push(name);
  }

  const unpublishedPackages: UnpublishedPackage[] = [];
  await forEachConcurrently(publicNames, REGISTRY_CONCURRENCY, async (name) => {
    if (!(await checkIsVersionPublished(name, version))) unpublishedPackages.push({ name, version });
  });
  return unpublishedPackages.toSorted((firstPackage, secondPackage) =>
    firstPackage.name.localeCompare(secondPackage.name),
  );
};
