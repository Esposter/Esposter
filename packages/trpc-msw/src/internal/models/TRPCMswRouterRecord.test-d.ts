import type { TRPCMswRouterRecord } from "#src/internal/models/TRPCMswRouterRecord";

import { initTRPC } from "@trpc/server";
import { describe, expect, expectTypeOf, test } from "vitest";
import { z } from "zod";

describe("tRPCMswRouterRecord type", () => {
  const t = initTRPC.context<{ id: string }>().create();
  const router = t.router({
    nested: t.router({ read: t.procedure.input(z.object({ id: z.string() })).query(() => new Date(0)) }),
    // A subscription is an AsyncIterable, which only an async generator yields.
    // oxlint-disable-next-line typescript/require-await -- limit: a subscription takes an AsyncIterable
    subscribe: t.procedure.subscription(async function* () {
      yield 0;
    }),
    write: t.procedure.output(z.number()).mutation(() => 0),
  });
  type RouterRecord = TRPCMswRouterRecord<{ id: string }, (typeof router)["_def"]["record"]>;

  test("#6 #25 query", () => {
    expect.hasAssertions();

    expectTypeOf<Parameters<Parameters<RouterRecord["nested"]["read"]["query"]>[0]>[0]["input"]>().toEqualTypeOf<{
      id: string;
    }>();
    expectTypeOf<ReturnType<Parameters<RouterRecord["nested"]["read"]["query"]>[0]>>().toEqualTypeOf<
      Date | PromiseLike<Date>
    >();
  });

  test("#22 mutation with an output parser", () => {
    expect.hasAssertions();

    expectTypeOf<ReturnType<Parameters<RouterRecord["write"]["mutation"]>[0]>>().toEqualTypeOf<
      number | PromiseLike<number>
    >();
    expectTypeOf<RouterRecord["write"]>().toEqualTypeOf<{ readonly mutation: RouterRecord["write"]["mutation"] }>();
  });

  test("#2 context", () => {
    expect.hasAssertions();

    expectTypeOf<Parameters<Parameters<RouterRecord["write"]["mutation"]>[0]>[0]["ctx"]>().toEqualTypeOf<{
      id: string;
    }>();
  });

  test("subscription", () => {
    expect.hasAssertions();

    expectTypeOf<ReturnType<Parameters<RouterRecord["subscribe"]["subscription"]>[0]>>().toExtend<
      AsyncIterable<number> | PromiseLike<AsyncIterable<number>>
    >();
  });
});
