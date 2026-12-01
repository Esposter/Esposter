import type { SQLWrapper } from "drizzle-orm";

import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { Column, is, isSQLWrapper, SQL, Subquery } from "drizzle-orm";

export const checkIsStatementLike = (value: unknown): value is SQLWrapper =>
  isSQLWrapper(value) &&
  !is(value, SQL) &&
  !is(value, Column) &&
  !is(value, Subquery) &&
  getStatementConfig(value) !== undefined;
