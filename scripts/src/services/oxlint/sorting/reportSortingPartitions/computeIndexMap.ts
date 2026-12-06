import type { SortingNode } from "#src/models/oxlint/sorting/SortingNode";

export const computeIndexMap = (nodes: SortingNode[]): Map<SortingNode, number> =>
  new Map<SortingNode, number>(nodes.map((node, index) => [node, index] as const));
