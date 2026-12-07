import { DEFAULT_PARITY_DIRECTORY } from "#src/services/fleet/data/constants";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { homedir } from "node:os";
import { relative } from "node:path";
import { describe, expect, test } from "vitest";

// A folder under the home folder, spelled the way a mod writes it
const getHomePath = (path: string): string => `~/${relative(homedir(), path).replaceAll("\\", "/")}`;

describe("path literals", () => {
  // The disk-scan mod ships without @esposter/shared-node, so the refusal it shows an agent spells the parity folder
  // Under the data root's default itself. That literal is kept, since the agent runs it as a command, and this test
  // Keeps it on the folder DEFAULT_PARITY_DIRECTORY derives from the data root
  test("the disk-scan refusal names the parity folder under the data root", () => {
    expect.hasAssertions();

    expect(readRepositoryFile("packages/genshin-mods/src/services/diskScan/getDiskScanRefusal.ts")).toContain(
      `\`${getHomePath(DEFAULT_PARITY_DIRECTORY)}\``,
    );
  });
});
