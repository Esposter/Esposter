// A member's path as the repo refers to it: its directory beneath its workspace directory, or only its directory for a
// Member at the repository root, which has no workspace directory to sit under
export const getWorkspacePackagePath = (workspaceDirectory: string, directory: string): string =>
  workspaceDirectory ? `${workspaceDirectory}/${directory}` : directory;
