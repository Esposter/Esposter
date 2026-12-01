import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { describe, vi } from "vitest";

// A tRPC read that throws on its first call and returns the value on every call after it
export const createFailOnceThenReturn = <T>(value: T) =>
  vi
    .fn<() => T>()
    .mockImplementationOnce(() => {
      throw TEST_TRPC_ERROR;
    })
    .mockReturnValue(value);

describe.todo("createFailOnceThenReturn");
