import type { WorkspaceProject } from "#vite/models/WorkspaceProject";

import { ROOT_URL } from "#vite/services/constants";
import { readPackageManifest } from "@esposter/configuration/read-package-manifest";
import { readWorkspacePackageDirectories } from "@esposter/configuration/read-workspace-package-directories";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Every member `pnpm-workspace.yaml` declares, so a project added under any of its globs gains its tasks with no
// Edit here. A folder with no manifest is no member and the reader skips it: a deleted package's restored output
const readWorkspaceProjects = (): WorkspaceProject[] => {
  const root = fileURLToPath(ROOT_URL);
  const projects = readWorkspacePackageDirectories(root).map((path) => ({
    directory: basename(path),
    manifest: readPackageManifest(join(root, path)),
    path,
    workspace: dirname(path) === "." ? "" : dirname(path),
  }));
  // A task is named by its folder alone, so two folders of one name would be one task
  const directories = projects.map(({ directory }) => directory);
  const duplicate = directories.find((directory, index) => directories.indexOf(directory) !== index);
  if (duplicate)
    /* oxlint-disable-next-line error-handling/no-bare-error -- runtime: this config loads before the packages
       build, so it cannot import `@esposter/shared`'s error */
    throw new Error(`Two workspace projects are both named ${duplicate}`);
  return projects;
};

export const WORKSPACE_PROJECTS: WorkspaceProject[] = readWorkspaceProjects();
