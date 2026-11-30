import type { ScopeValue } from "#src/models/realtime/ScopeValue";
import type { ScopeTopic } from "@esposter/db-schema";

import { getScopeValueTopic } from "#src/services/realtime/getScopeValueTopic";

// The scope topic of each scope value, in the order the values are given
export const getScopeTopics = (scopeValues: ScopeValue[]): Promise<ScopeTopic[]> =>
  Promise.all(scopeValues.map((scopeValue) => getScopeValueTopic(scopeValue)));
