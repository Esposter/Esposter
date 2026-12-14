// The paths a change touched, each with every folder above it, so asking whether a path or a folder was touched is one
// Lookup however many paths changed
export const getChangedPathSet = (paths: Iterable<string>): Set<string> => {
  const changedPaths = new Set<string>();
  for (const path of paths) {
    let end = path.length;
    while (end > 0 && !changedPaths.has(path.slice(0, end))) {
      changedPaths.add(path.slice(0, end));
      end = path.lastIndexOf("/", end - 1);
      if (end === -1) break;
    }
  }
  return changedPaths;
};
