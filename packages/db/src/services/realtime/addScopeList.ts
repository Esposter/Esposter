import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadReference } from "#src/models/realtime/ReadReference";

import { addScopes } from "#src/services/realtime/addScopes";

// A list names a scope per value it holds, however long: the header's budget collapses the topics of a read that names
// Too many
export const addScopeList = (reference: ReadReference, values: readonly unknown[], context: ReadContext) => {
  for (const value of values) addScopes(reference.columns, value, context, reference.isThroughSubquery);
};
