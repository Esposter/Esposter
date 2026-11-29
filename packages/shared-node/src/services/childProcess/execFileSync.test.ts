import type { execFileSync as baseExecFileSync } from "node:child_process";

import { execFileSync } from "#src/services/childProcess/execFileSync";
import { setupHiddenWindowSuite } from "#src/services/childProcess/setupHiddenWindowSuite.test";
import { describe, vi } from "vitest";

const { nodeFunction } = vi.hoisted(() => ({ nodeFunction: vi.fn<typeof baseExecFileSync>() }));

vi.mock(import("node:child_process"), () => ({ execFileSync: nodeFunction as unknown as typeof baseExecFileSync }));

describe(execFileSync, () => {
  const file = "";
  const args: string[] = [];

  setupHiddenWindowSuite(execFileSync as (...parameters: unknown[]) => void, nodeFunction, [file, args]);
});
