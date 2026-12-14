// The facts of several statements, each once, in an order that does not depend on the order they were read in
export const uniqueSorted = <T>(items: T[], toSerial: (item: T) => string): T[] => {
  const serialItemMap = new Map<string, T>();
  for (const item of items) serialItemMap.set(toSerial(item), item);
  return [...serialItemMap]
    .toSorted(([firstSerial], [secondSerial]) => (firstSerial < secondSerial ? -1 : firstSerial > secondSerial ? 1 : 0))
    .map(([, item]) => item);
};
