import { checkIsRecord } from "@esposter/shared";
import { is, Table } from "drizzle-orm";

export const getRelationalTable = (statement: unknown) =>
  checkIsRecord(statement) && is(statement.table, Table) ? statement.table : undefined;
