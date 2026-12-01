import type { SQLWrapper } from "drizzle-orm";

import { getSelectedFields } from "#src/services/realtime/getSelectedFields";
import { Column, is } from "drizzle-orm";

// The first column a subquery selects, which is what an `in` compares its column against
export const getFirstSelectedColumn = (statement: SQLWrapper) =>
  Object.values(getSelectedFields(statement)).find((field): field is Column => is(field, Column));
