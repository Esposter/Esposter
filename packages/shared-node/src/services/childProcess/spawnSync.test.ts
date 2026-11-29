import type { spawnSync as baseSpawnSync } from "node:child_process";

import { setupHiddenWindowSuite } from "#src/services/childProcess/setupHiddenWindowSuite.test";
import { spawnSync } from "#src/services/childProcess/spawnSync";
import { describe, vi } from "vitest";

const { nodeFunction } = vi.hoisted(() => ({ nodeFunction: vi.fn<typeof baseSpawnSync>() }));

vi.mock(import("node:child_process"), () => ({ spawnSync: nodeFunction as unknown as typeof baseSpawnSync }));

describe(spawnSync, () => {
  const file = "";
  const args: string[] = [];

  setupHiddenWindowSuite(spawnSync as (...parameters: unknown[]) => void, nodeFunction, [file, args]);
});
