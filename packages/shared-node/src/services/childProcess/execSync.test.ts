import type { execSync as baseExecSync } from "node:child_process";

import { execSync } from "#src/services/childProcess/execSync";
import { setupHiddenWindowSuite } from "#src/services/childProcess/setupHiddenWindowSuite.test";
import { describe, expect, test, vi } from "vitest";

const { nodeFunction } = vi.hoisted(() => ({ nodeFunction: vi.fn<typeof baseExecSync>() }));

vi.mock(import("node:child_process"), () => ({ execSync: nodeFunction as unknown as typeof baseExecSync }));

describe(execSync, () => {
  const file = "";

  setupHiddenWindowSuite(execSync as (...parameters: unknown[]) => void, nodeFunction, [file]);

  test("an undefined options argument is the options slot, not an args slot", () => {
    expect.hasAssertions();

    execSync(file, undefined);

    expect(nodeFunction).toHaveBeenCalledExactlyOnceWith(file, { windowsHide: true });
  });
});
