import type { PredictedAggregate } from "#src/models/derived/PredictedAggregate";
import type { ReadHeldDerived } from "#src/models/derived/ReadHeldDerived";
import type { RecordedWrite } from "#src/models/shared/overlay/RecordedWrite";

import { checkIsTombstone } from "#src/services/derived/checkIsTombstone";
import { getVersion } from "#src/services/derived/getVersion";
import { DerivedRelation } from "@esposter/db-schema";

// A removal takes the row's replies with it, so a self-relation count's subtree is the row's own held count of it. The
// Subtree is undefined when that count is not held at the row's version, and the removal then predicts nothing above it
export const getRemovedSubtree = (
  write: RecordedWrite,
  id: string,
  aggregate: PredictedAggregate,
  readHeld: ReadHeldDerived,
): number | undefined => {
  if (!write.before || !checkIsTombstone(write.after) || checkIsTombstone(write.before)) return 0;
  if (aggregate.contributor !== aggregate.table || aggregate.relation.kind !== DerivedRelation.Ancestors) return 0;

  const held = readHeld(aggregate.table, id);
  if (!held || held.version < getVersion(write.before)) return undefined;

  const subtree: unknown = Reflect.get(held.values, aggregate.name);
  return typeof subtree === "number" ? subtree : undefined;
};
