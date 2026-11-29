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

  test.each([
    ["1600", "1600 is not 2 comma-separated numbers"],
    ["1600x", "1600, holds an empty entry, not a number"],
    ["axb", "a,b holds a, not a number"],
  ])("refuses the size %s before it measures", async (size, message) => {
    expect.hasAssertions();

    await expect(
      runCommand(genshinParityCommand, { rawArgs: ["stalls", "login-door", "--size", size] }),
    ).rejects.toThrow(new InvalidOperationError(Operation.Read, "size", message));
    expect(measureStalls).not.toHaveBeenCalled();
  });
});
