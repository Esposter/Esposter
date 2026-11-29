import type { PackageManifest } from "@esposter/configuration";

export interface WorkspacePackage {
  directory: string;
  manifest: PackageManifest;
  // The member's directory from the repository root, as pnpm-workspace.yaml names it
  path: string;
  workspaceDirectory: string;
}
