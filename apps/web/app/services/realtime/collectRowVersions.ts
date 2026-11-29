import type { RowVersion } from "@esposter/db-schema";

import { createCollector } from "#src/services/realtime/createCollector";

// The row versions the mutation in flight collects, set while a mutation starts its calls. A tRPC call runs its links
// As it is made, so the row versions link takes this collector then and adds each row its answer names
const rowVersionCollector = createCollector<RowVersion>();

export const readActiveRowVersions = rowVersionCollector.readActive;

// Runs a mutation and collects the row versions every tRPC call it starts synchronously answers with. A call started
// After the mutation's first await is outside the collection, so a mutation that must be watched starts its calls
// Before awaiting anything
export const collectRowVersions = async <T>(
  call: () => Promise<T>,
): Promise<{ result: T; rowVersions: RowVersion[] }> => {
  const { items: rowVersions, result } = await rowVersionCollector.collect(call);
  return { result, rowVersions };
};
