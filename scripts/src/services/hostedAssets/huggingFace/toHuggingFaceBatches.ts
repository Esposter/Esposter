// Splits records into runs whose bytes stay within a budget, in order, so each commit holds one run's bodies in memory
// And a repository is committed to a handful of times rather than once a file. A record over the budget is a run alone
export const toHuggingFaceBatches = <T extends { byteLength: number }>(records: T[], maxBytes: number): T[][] => {
  const batches: T[][] = [];
  let batchBytes = 0;
  for (const record of records) {
    const batch = batches.at(-1);
    if (batch === undefined || batchBytes + record.byteLength > maxBytes) {
      batches.push([record]);
      batchBytes = record.byteLength;
    } else {
      batch.push(record);
      batchBytes += record.byteLength;
    }
  }
  return batches;
};
