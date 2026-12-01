import type { WorkspacePackage } from "#src/models/dependencies/score/WorkspacePackage";
import type { ManifestFile } from "#src/models/shared/ManifestFile";

import { APP_DIRECTORY } from "#src/services/shared/constants";
import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";
import { dirname } from "node:path";

// Every workspace package other than the root and the app, by its directory from the repository root
export const getWorkspacePackages = (manifestFiles: ManifestFile[]): WorkspacePackage[] => {
  const workspacePackages: WorkspacePackage[] = [];

  for (const { manifest, path } of manifestFiles) {
    const directory = toRepositoryPath(dirname(path));
    // oxlint-disable-next-line selector-ban/no-restricted-syntax -- a workspace path, empty at the root
    if (manifest.name === undefined || directory === "" || directory === APP_DIRECTORY) continue;

    workspacePackages.push({ directory, packageName: manifest.name });
  }

  return workspacePackages;
};
