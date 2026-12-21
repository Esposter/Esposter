import { runLoggedRead } from "#src/services/shared/runLoggedRead";
import { InvalidOperationError, noop, Operation } from "@esposter/shared";
import { afterEach, describe, expect, test, vi } from "vitest";

const checkLive = () => false;

describe(runLoggedRead, () => {
  const RESULT = 1;
  const ERROR = new InvalidOperationError(Operation.Read, runLoggedRead.name, "a read that fails");

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("hands the result to onResult while the read is live", async () => {
    expect.hasAssertions();

    const onResult = vi.fn<(result: number) => void>();

    await runLoggedRead(() => Promise.resolve(RESULT), onResult);

    expect(onResult).toHaveBeenCalledExactlyOnceWith(RESULT);
  });

  test("logs a failure and hands it on to onError", async () => {
    expect.hasAssertions();

    const consoleError = vi.spyOn(console, "error").mockImplementation(noop);
    const onError = vi.fn<() => void>();

    await runLoggedRead(() => Promise.reject(ERROR), noop, { onError });

    expect(consoleError).toHaveBeenCalledExactlyOnceWith(ERROR);
    expect(onError).toHaveBeenCalledExactlyOnceWith();
  });

  test("neither applies a result nor logs a failure once the read is no longer live", async () => {
    expect.hasAssertions();

    const consoleError = vi.spyOn(console, "error").mockImplementation(noop);
    const onResult = vi.fn<(result: number) => void>();
    const onError = vi.fn<() => void>();
    await runLoggedRead(() => Promise.resolve(RESULT), onResult, { checkLive });
    await runLoggedRead(() => Promise.reject(ERROR), noop, { checkLive, onError });

    expect(onResult).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });
});
