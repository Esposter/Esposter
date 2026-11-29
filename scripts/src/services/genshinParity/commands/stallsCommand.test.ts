import { genshinParityCommand } from "#src/services/genshinParity/commands/genshinParityCommand";
import { measureStalls } from "#src/services/genshinParity/shared/measureStalls";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { runCommand } from "citty";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/measureStalls"), () => ({
  measureStalls: vi.fn<() => Promise<string>>(),
}));

describe("stallsCommand", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  test("refuses the size 1600 before it measures", async () => {
    expect.hasAssertions();

    await expect(
      runCommand(genshinParityCommand, { rawArgs: ["stalls", "login-door", "--size", "1600"] }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: ${new InvalidOperationError(Operation.Read, "size", "1600 is not 2 comma-separated numbers").message}]`,
    );
    expect(measureStalls).not.toHaveBeenCalled();
  });

  test("refuses the size 1600x before it measures", async () => {
    expect.hasAssertions();

    await expect(
      runCommand(genshinParityCommand, { rawArgs: ["stalls", "login-door", "--size", "1600x"] }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: ${new InvalidOperationError(Operation.Read, "size", "1600, holds an empty entry, not a number").message}]`,
    );
    expect(measureStalls).not.toHaveBeenCalled();
  });

  test("refuses the size axb before it measures", async () => {
    expect.hasAssertions();

    await expect(
      runCommand(genshinParityCommand, { rawArgs: ["stalls", "login-door", "--size", "axb"] }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: ${new InvalidOperationError(Operation.Read, "size", "a,b holds a, not a number").message}]`,
    );
    expect(measureStalls).not.toHaveBeenCalled();
  });
});
