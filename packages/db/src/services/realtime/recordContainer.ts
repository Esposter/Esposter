import type { Recorder } from "#src/models/realtime/Recorder";

import { checkIsStatement } from "#src/services/realtime/checkIsStatement";
import { recordCallback } from "#src/services/realtime/recordCallback";
import { recordResult } from "#src/services/realtime/recordResult";
import { checkIsFunction } from "#src/util/function/checkIsFunction";

// An object that hands out queries, such as the database or its relational `query` tables. A method that returns a
// Query returns it recorded, and an object it holds is one too, so `db.query.rooms.findFirst()` is recorded. A callback
// A method is given has the handles it is called with recorded in turn, so a `transaction` callback's transaction is
// Too
export const recordContainer = <T extends object>(container: T, recorder: Recorder): T =>
  new Proxy(container, {
    get: (target, property) => {
      const value: unknown = Reflect.get(target, property, target);
      if (typeof value === "function")
        return (...args: unknown[]) =>
          recordResult(
            Reflect.apply(
              value,
              target,
              args.map((arg) => (checkIsFunction(arg) ? recordCallback(arg, recorder, recordContainer) : arg)),
            ),
            recorder,
            recordContainer,
          );
      if (typeof value === "object" && value !== null && !(value instanceof Promise) && !checkIsStatement(value))
        return recordContainer(value, recorder);
      return value;
    },
  });
