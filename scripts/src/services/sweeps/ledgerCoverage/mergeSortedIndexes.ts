import { InvalidOperationError, Operation } from "@esposter/shared";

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
      // The loop runs only while a value remains, so with the second list spent the first still holds one
      if (firstValue === undefined) throw new InvalidOperationError(Operation.Read, "indexes", "both lists are spent");
      merged.push(firstValue);
      firstIndex++;
    } else {
      merged.push(secondValue);
      secondIndex++;
    }
  }
  return merged;
};
