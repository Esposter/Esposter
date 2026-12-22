import { genshinParityCommand } from "#src/services/genshinParity/commands/genshinParityCommand";
import { buildParityPage } from "#src/services/genshinParity/load/buildParityPage";
import { startParityServer } from "#src/services/genshinParity/load/startParityServer";
import { runCommand } from "citty";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/load/buildParityPage"), () => ({
  buildParityPage: vi.fn<typeof buildParityPage>(),
}));
vi.mock(import("#src/services/genshinParity/load/startParityServer"), () => ({
  startParityServer: vi.fn<typeof startParityServer>(),
}));

describe("loadCommand", () => {
  test("rejects an invalid viewport before building or serving the page", async () => {
    expect.hasAssertions();

    await expect(
      runCommand(genshinParityCommand, { rawArgs: ["load", "a", "1", "0"] }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: height, 0 is not a whole number of 1 or more]`,
    );
    expect(buildParityPage).not.toHaveBeenCalled();
    expect(startParityServer).not.toHaveBeenCalled();
  });
});
