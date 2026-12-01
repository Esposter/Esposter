import { exportTree } from "#src/services/sweeps/directives/exportTree";
import { mirrorNodeModules } from "#src/services/sweeps/directives/mirrorNodeModules";

// The copy the census lints: the committed tree under the base folder, with the checkout's dependencies reachable from
// It. Returns the tree's path
export const buildCopy = (root: string, base: string): string => {
  const tree = exportTree(root, base);
  mirrorNodeModules(root, tree);
  return tree;
};
