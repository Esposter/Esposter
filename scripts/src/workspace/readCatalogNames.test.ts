import { DependencyGroup } from "#src/models/outdatedDependencies/shared/DependencyGroup";
import { getSection } from "#src/services/outdatedDependencies/workspace/getSection";
import { parseWorkspaceEntries } from "#src/services/outdatedDependencies/workspace/parseWorkspaceEntries";
import { describe } from "vitest";

// The package names the catalog of a workspace file lists
export const readCatalogNames = (workspaceYaml: string): string[] =>
  parseWorkspaceEntries(DependencyGroup.Catalog, getSection(DependencyGroup.Catalog, workspaceYaml)).map(
    ({ packageName }) => packageName,
  );

describe.todo("readCatalogNames");
