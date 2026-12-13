// The mirrored reads the setup's fetch has started and not yet settled. A read is in the set from the fetch that asks
// For it until its bytes settle, so the helper that waits for the reads can wait for the set to empty
export const mirroredReadsInFlight = new Set<Promise<unknown>>();
