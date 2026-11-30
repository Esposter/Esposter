import type { Recorder } from "#src/models/realtime/Recorder";

import { is } from "drizzle-orm";
import { SQLiteAsyncTransaction } from "drizzle-orm/sqlite-core";

// The callback is called as it was, with its transaction recorded. A transaction is a handle of the database it came
// From, so a statement run on it is recorded as one the database ran
export const recordCallback = (
  callback: (...args: unknown[]) => unknown,
  recorder: Recorder,
  recordContainer: <T extends object>(container: T, recorder: Recorder) => T,
) =>
  function (this: unknown, ...args: unknown[]): unknown {
    return Reflect.apply(
      callback,
      this,
      args.map((arg) => (is(arg, SQLiteAsyncTransaction) ? recordContainer(arg, recorder) : arg)),
    );
  };
