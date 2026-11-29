import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";

import { ID_SEPARATOR } from "@esposter/shared";

// A declared column's identity in the set: its table and its column name
export const getDerivedColumnKey = (entry: DerivedColumnEntry): string => [entry.table, entry.name].join(ID_SEPARATOR);
