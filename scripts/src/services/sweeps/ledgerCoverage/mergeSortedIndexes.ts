// Two ascending lists of positions merged into one ascending list, so a pair of event groups reads in the order the
// Events themselves sit
export const mergeSortedIndexes = (first: readonly number[], second: readonly number[]): number[] => {
  const merged: number[] = [];
  let firstIndex = 0;
  let secondIndex = 0;
  while (firstIndex < first.length || secondIndex < second.length) {
    const firstValue = first[firstIndex];
    const secondValue = second[secondIndex];
    if (secondValue === undefined || (firstValue !== undefined && firstValue < secondValue)) {
      merged.push(firstValue ?? 0);
      firstIndex++;
    } else {
      merged.push(secondValue);
      secondIndex++;
    }
  }
  return merged;
};
