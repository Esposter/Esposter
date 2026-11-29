// The shard each item runs on, by Graham's longest-processing-time rule: the items are taken longest first, each going
// To the shard with the least total so far, which lands within 4/3 of the best split. The order is fixed by the
// Duration and then the item's own index, so every shard computes the same assignment from the same durations
export const getShardIndexes = (durations: number[], count: number): number[] => {
  const loads = Array.from({ length: count }, () => 0);
  const shardIndexes = Array.from(durations, () => 0);
  for (const itemIndex of durations
    .map((_duration, index) => index)
    .toSorted(
      (leftItemIndex, rightItemIndex) =>
        (durations[rightItemIndex] ?? 0) - (durations[leftItemIndex] ?? 0) || leftItemIndex - rightItemIndex,
    )) {
    const shardIndex = loads.indexOf(Math.min(...loads));
    shardIndexes[itemIndex] = shardIndex;
    loads[shardIndex] = (loads[shardIndex] ?? 0) + (durations[itemIndex] ?? 0);
  }
  return shardIndexes;
};
