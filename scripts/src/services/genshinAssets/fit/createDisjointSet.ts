// Numbers below `count` in groups that only ever merge, each on its own at first: `join` merges two numbers' groups,
// And `findRoot` names a number's group by one of its members, the same for every member until the group next merges
export const createDisjointSet = (
  count: number,
): { findRoot: (member: number) => number; join: (first: number, second: number) => void } => {
  const parents = Int32Array.from({ length: count }, (_parent, member) => member);
  const findRoot = (member: number): number => {
    let root = member;
    while ((parents[root] ?? root) !== root) root = parents[root] ?? root;
    let current = member;
    while (current !== root) {
      const parent = parents[current] ?? root;
      parents[current] = root;
      current = parent;
    }
    return root;
  };
  return {
    findRoot,
    join: (first, second) => {
      parents[findRoot(second)] = findRoot(first);
    },
  };
};
