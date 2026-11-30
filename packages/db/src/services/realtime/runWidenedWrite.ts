import type { SQLWrapper } from "drizzle-orm";

import { checkIsRecord } from "@esposter/shared";

// A write that asks for no RETURNING is widened to name its rows, and it runs through `run`, the method its
// Caller awaited. Whatever holds that method holds the write too. D1's `run` answers the rows a RETURNING statement
// Names as `results`
export const runWidenedWrite = async (statement: PromiseLike<unknown> & SQLWrapper): Promise<unknown> => {
  const run: unknown = await Reflect.apply(Reflect.get(statement, "run", statement), statement, []);
  return checkIsRecord(run) ? run.results : undefined;
};
