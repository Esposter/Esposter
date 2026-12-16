import type { PackageManifest } from "@esposter/configuration";

export interface WorkspaceProject {
  // The folder's name, which names the project's tasks
  directory: string;
  manifest: PackageManifest;
  // The folder relative to the workspace root, which is the `cwd` of the project's tasks
  path: string;
  // The workspace folder it sits under, `packages` or `apps`, empty for a member at the root
  workspace: string;
}
