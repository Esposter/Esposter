import type { Recorder } from "#src/models/realtime/Recorder";
import type { SQLWrapper } from "drizzle-orm";

import { answerReturned, statementAnswerMap } from "#src/services/realtime/answerReturned";
import { checkIsStatement } from "#src/services/realtime/checkIsStatement";
import { SYNC_EXECUTE_METHODS } from "#src/services/realtime/constants";
import { getBeforeReads } from "#src/services/realtime/getBeforeReads";
import { getWriteTable } from "#src/services/realtime/getWriteTable";
import { runStatement } from "#src/services/realtime/runStatement";
import { widenReturning } from "#src/services/realtime/widenReturning";
import { widenUnreturnedWrite } from "#src/services/realtime/widenUnreturnedWrite";
import { checkIsRecord, getResultAsync } from "@esposter/shared";

// A query that records itself when it is awaited. `then` is where a query runs from, so the record is made there, and
// The rows it resolves to are handed to the record before the awaiting caller sees them. A write that needs reads
// Before it runs runs them in the same batch, ahead of it, so they see the rows as the write does. The query's other
// Methods run on the query they came from, and a query one of them returns is recorded in turn, so a chain is recorded
// Once, at its end. `catch` and `finally` run with the recorded query as `this`, so the `then` they call is the
// Recorded one
export const recordStatement = <T extends PromiseLike<unknown> & SQLWrapper>(statement: T, recorder: Recorder): T => {
  const recorded: T = new Proxy(statement, {
    get: (target, property) => {
      if (property === "then")
        return (
          onFulfilled?: ((value: unknown) => unknown) | null,
          onRejected?: ((reason: unknown) => unknown) | null,
        ) => {
          const executed = widenUnreturnedWrite(target);
          const complete = recorder.record(executed.statement);
          const reads = getBeforeReads(recorder.database, target);
          return getResultAsync(() => runStatement(recorder, executed, reads)).match(
            ({ before, result }) => {
              complete(result, before);
              const answer = executed.answer ? executed.answer(result) : answerReturned(recorded, result);
              return onFulfilled ? onFulfilled(answer) : answer;
            },
            (error) => {
              if (onRejected) return onRejected(error);
              throw error;
            },
          );
        };

      const value: unknown = Reflect.get(target, property, target);
      if (typeof value !== "function") return value;
      // A write's RETURNING is widened with its table's scope columns before it runs, so the rows it names carry them
      if (property === "returning")
        return (...args: unknown[]) => {
          const table = getWriteTable(target);
          const widened = table && checkIsRecord(args[0]) ? widenReturning(table, args[0]) : undefined;
          const result: unknown = Reflect.apply(value, target, widened ? [widened.fields] : args);
          if (!checkIsStatement(result)) return result;
          const returned = recordStatement(result, recorder);
          if (widened?.answer) statementAnswerMap.set(returned, widened.answer);
          return returned;
        };
      // A synchronous execution, as a Durable Object's SQLite runs its statements: the statement runs when it is
      // Called, so it is recorded there, with the rows it returned. A write answers its run result, which names no row
      if (typeof property === "string" && SYNC_EXECUTE_METHODS.has(property))
        return (...args: unknown[]) => {
          // A write `run()` executes asks for no rows, so it runs as the rows it changes and answers none
          const widened = property === "run" ? widenUnreturnedWrite(target) : undefined;
          if (widened?.answer) {
            const complete = recorder.record(widened.statement);
            complete(
              Reflect.apply(Reflect.get(widened.statement, "all", widened.statement), widened.statement, []),
              [],
            );
            return undefined;
          }
          const complete = recorder.record(target);
          const result: unknown = Reflect.apply(value, target, args);
          if (property === "run") {
            complete(undefined, []);
            return result;
          }
          complete(result, []);
          return answerReturned(recorded, result);
        };
      const self = property === "catch" || property === "finally" ? recorded : target;
      return (...args: unknown[]) => {
        const result: unknown = Reflect.apply(value, self, args);
        return checkIsStatement(result) ? recordStatement(result, recorder) : result;
      };
    },
  });
  return recorded;
};
