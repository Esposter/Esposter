import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { forEachConcurrently } from "#src/services/shared/forEachConcurrently";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { setImmediate } from "node:timers/promises";
import { describe, expect, test } from "vitest";

describe(forEachConcurrently, () => {
  const items = ["a", "b", "c", "d", "e"];
  const limit = 2;

  test("runs every item with the limit in flight, and never more", async () => {
    expect.hasAssertions();

    const started: string[] = [];
    let inFlight = 0;
    let maxInFlight = 0;

    await forEachConcurrently(items, limit, async (item) => {
      started.push(item);
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await setImmediate();
      inFlight -= 1;
    });

    expect(started.toSorted()).toStrictEqual(items);
    expect(maxInFlight).toBe(limit);
  });

  test("runs every item of an async iterable", async () => {
    expect.hasAssertions();

    const started: string[] = [];

    await forEachConcurrently(
      /* oxlint-disable-next-line typescript/require-await -- runtime: an AsyncIterable is what forEachConcurrently
         reads, and only an async generator yields one */
      (async function* () {
        for (const item of items) yield item;
      })(),
      limit,
      async (item) => {
        started.push(item);
        await Promise.resolve();
      },
    );

    expect(started.toSorted()).toStrictEqual(items);
  });

  test("rejects with the first failure once the calls in flight have settled", async () => {
    expect.hasAssertions();

    const settled: string[] = [];

    const run = forEachConcurrently(items, limit, async (item) => {
      await Promise.resolve();
      if (item === "a") throw new InvalidOperationError(Operation.Create, item, " ");
      settled.push(item);
    });

    await expect(run).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: a,  ]`,
    );
    expect(settled).toStrictEqual(["b"]);
  });

  test("rejects with a call's failure ahead of a listing failure that came after it", async () => {
    expect.hasAssertions();

    const run = forEachConcurrently(
      (async function* () {
        yield "a";
        await setImmediate();
        throw new InvalidOperationError(Operation.Read, TEST_FILENAME, " ");
      })(),
      limit,
      async (item) => {
        await Promise.resolve();
        throw new InvalidOperationError(Operation.Create, item, " ");
      },
    );

    await expect(run).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: a,  ]`,
    );
  });
});
