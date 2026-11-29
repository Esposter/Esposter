import type { LockTreeNode } from "#src/models/outdatedDependencies/shared/LockTreeNode";

import { parseLockTree } from "#src/services/outdatedDependencies/lock/parseLockTree";

// The tree is the lockfile's last document, the one with the importers and the snapshots
const TREE_DOCUMENT_MARKER = "\n---\n";

export const readLockfileTree = (lockYaml: string): LockTreeNode => {
  const treeStart = lockYaml.lastIndexOf(TREE_DOCUMENT_MARKER);
  return parseLockTree(treeStart === -1 ? lockYaml : lockYaml.slice(treeStart));
};
