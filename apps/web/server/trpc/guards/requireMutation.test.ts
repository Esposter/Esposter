import type { TRPCError } from "@trpc/server";

import { requireMutation } from "#server/trpc/guards/requireMutation";
import { getResult, InvalidOperationError, noop, Operation } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(requireMutation, () => {
  const name = "name";

  test("returns result when defined", () => {
    expect.hasAssertions();

    const result = { id: "" };
    const returnedResult = requireMutation(result, Operation.Create, name, "");

    expect(returnedResult).toBe(result);
  });

  test.each([
    { code: undefined, expectedCode: "BAD_REQUEST" },
    { code: "NOT_FOUND", expectedCode: "NOT_FOUND" },
  ] as const)("throws TRPCError with code $expectedCode when result is undefined", ({ code, expectedCode }) => {
    expect.hasAssertions();

    getResult(() => {
      requireMutation(undefined, Operation.Create, name, "-1", code);
    }).match(noop, (error) => {
      expect((error as TRPCError).code).toBe(expectedCode);
      expect(error).toMatchInlineSnapshot(
        `[TRPCError: ${new InvalidOperationError(Operation.Create, name, "-1").message}]`,
      );
    });
  });
});
