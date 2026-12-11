import { parse } from "yaml";

// The `packages:` globs of a pnpm workspace file, read through a YAML parser. The parser owns the file's line endings,
// Its final line and its other sections, so none of them is matched here. A file it cannot read throws, rather than
// Declaring no packages and leaving every caller covering nothing.
export const parseWorkspacePackageGlobs = (workspaceYaml: string): string[] => {
  const workspace: { packages?: string[] } | null = parse(workspaceYaml);
  return workspace?.packages ?? [];
};
