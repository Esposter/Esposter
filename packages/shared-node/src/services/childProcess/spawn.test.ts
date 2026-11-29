import type { spawn as baseSpawn } from "node:child_process";

import { setupHiddenWindowSuite } from "#src/services/childProcess/setupHiddenWindowSuite.test";
import { spawn } from "#src/services/childProcess/spawn";
import { describe, expect, test, vi } from "vitest";

const { nodeFunction } = vi.hoisted(() => ({ nodeFunction: vi.fn<typeof baseSpawn>() }));

vi.mock(import("node:child_process"), () => ({ spawn: nodeFunction as unknown as typeof baseSpawn }));

describe(spawn, () => {
  const file = "";
  const args: string[] = [];

  setupHiddenWindowSuite(spawn as (...parameters: unknown[]) => void, nodeFunction, [file, args]);

  test("keeps the caller's options when the args slot is passed as undefined", () => {
    expect.hasAssertions();

    spawn(file, undefined, { cwd: file });

    expect(nodeFunction).toHaveBeenCalledExactlyOnceWith(file, undefined, { cwd: file, windowsHide: true });
  });
});
