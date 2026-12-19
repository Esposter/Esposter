// Two ascending lists of positions merged into one ascending list, so a pair of event groups reads in the order the
// Events themselves sit
export const mergeSortedIndexes = (first: readonly number[], second: readonly number[]): number[] => {
  const merged: number[] = [];
  let firstIndex = 0;
  let secondIndex = 0;
  while (firstIndex < first.length || secondIndex < second.length) {
    const firstValue = first[firstIndex];
    const secondValue = second[secondIndex];
    // The loop runs only while a value remains, so whichever side is not spent holds one
    if (firstValue !== undefined && (secondValue === undefined || firstValue < secondValue)) {
      merged.push(firstValue);
      firstIndex++;
    } else if (secondValue !== undefined) {
      merged.push(secondValue);
      secondIndex++;
    }
  }
  return merged;
};
