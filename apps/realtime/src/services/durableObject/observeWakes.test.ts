import type { ColumnTopic } from "@esposter/db-schema";

import { getRpcMethods } from "#src/services/durableObject/getRpcMethods.test";
import { wakeFailures } from "#src/services/durableObject/wakeFailures.test";
import { getWokenTopics } from "@esposter/db-mock";
import { describe } from "vitest";

// The contract an observed object answers: each method answers a promise of its result, as the object's RPC stub does.
// The entry is the check's own channel, so it keeps the type the object gives it
export type ObservedContract<T> = {
  [K in keyof T]: K extends "invoke"
    ? T[K]
    : T[K] extends (...args: infer TArgs) => infer TResult
      ? (...args: TArgs) => Promise<Awaited<TResult>>
      : T[K];
};

// The entry the check goes through, which answers each call with its result, its read set and the write set it
// Published
interface Invoker {
  invoke: (
    member: string,
    args: unknown[],
  ) => Promise<{ readSet: ColumnTopic[]; result: unknown; writeSet: ColumnTopic[] }>;
}

// An answer a read gave, with the read set it watched, kept to be asked again after a later write
interface ObservedRead {
  answer: string;
  args: unknown[];
  member: string;
  readSet: ColumnTopic[];
}

// Observes an object's RPC methods: each call runs through its entry, and a call whose write set is non-empty is
// A write. After A write, every read answered before it that recorded a read set is asked again, and an answer that
// Changed must be one a topic the write published wakes, by the read set the read reported. A call that recorded no
// Read set reads no rows, so no write changes its answer through them, and it is not asked again, which keeps a call
// With a side effect from running twice
export const observeWakes = <T extends object>(object: T): ObservedContract<T> => {
  // The forced conversion: the object's entry is typed by its class, and the check reaches it by the name each call has

  const invoker = object as unknown as Invoker;
  const rpcMethods = new Set(getRpcMethods(object));
  const reads = new Map<string, ObservedRead>();
  // The forced conversion: the proxy answers each RPC method as a promise, which the contract types it as

  return new Proxy(object, {
    get: (target, member) => {
      const value: unknown = Reflect.get(target, member, target);
      if (typeof member !== "string" || !rpcMethods.has(member))
        return typeof value === "function" ? value.bind(target) : value;
      return async (...args: unknown[]) => {
        const { readSet, result, writeSet } = await invoker.invoke(member, args);
        if (writeSet.length === 0) {
          if (readSet.length > 0)
            reads.set(JSON.stringify([member, args]), { answer: JSON.stringify(result), args, member, readSet });
          return result;
        }
        for (const read of reads.values()) {
          /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Each step reads the last: each read is asked
             in turn, against the rows the last one left */
          const { result: answered } = await invoker.invoke(read.member, read.args);
          const answer = JSON.stringify(answered);
          if (answer !== read.answer && getWokenTopics(read.readSet, writeSet).length === 0)
            wakeFailures.push(
              `${read.member}(${JSON.stringify(read.args)}) changed by ${member}(${JSON.stringify(args)}), which no topic it watches woke`,
            );
          read.answer = answer;
        }
        return result;
      };
    },
  }) as ObservedContract<T>;
};

// Describes nothing: the check is imported by the object suites, which run its self-test beside it
describe.todo("observeWakes");
