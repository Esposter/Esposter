import type { SkinnedRenderer } from "#src/models/genshinAssets/avatar/SkinnedRenderer";

import { readSkinnedRenderers } from "#src/services/genshinAssets/avatar/readSkinnedRenderers";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

// A pointer as a dump holds it, naming the path ID of its file index's object
const pointer = (m_FileID: number, m_PathID: number): { m_FileID: number; m_PathID: number } => ({
  m_FileID,
  m_PathID,
});
const byMeshPathId = (firstRenderer: SkinnedRenderer, secondRenderer: SkinnedRenderer): number =>
  (firstRenderer.mesh?.pathId ?? "").localeCompare(secondRenderer.mesh?.pathId ?? "");

describe(readSkinnedRenderers, () => {
  let directory: string;

  beforeEach(async () => {
    directory = await createTempDirectory(TEST_FILENAME);
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("resolves a mesh whose pointer names a second CAB to that CAB, and one with no file index to its own", async () => {
    expect.hasAssertions();

    const cabMap = new Map([
      ["a", { block: "00/a.blk", dependencies: ["b"], offset: 1 }],
      ["b", { block: "00/b.blk", dependencies: [], offset: 2 }],
    ]);
    const cabDirectory = join(directory, "00", "SkinnedMeshRenderer", "a");
    await mkdir(cabDirectory, { recursive: true });
    const renderer = (m_Mesh: { m_FileID: number; m_PathID: number }) => ({
      m_Bones: [],
      m_GameObject: pointer(0, 1),
      m_Materials: [],
      m_Mesh,
      m_RootBone: pointer(0, 0),
    });
    await writeFile(join(cabDirectory, "SkinnedMeshRenderer#1.json"), JSON.stringify(renderer(pointer(1, 7))));
    await writeFile(join(cabDirectory, "SkinnedMeshRenderer#2.json"), JSON.stringify(renderer(pointer(0, 9))));

    const renderers = await readSkinnedRenderers(directory, cabMap);

    expect(renderers.toSorted(byMeshPathId).map(({ file, mesh }) => ({ file, mesh }))).toStrictEqual([
      { file: "a", mesh: { block: "00/b.blk", file: "b", pathId: "7" } },
      { file: "a", mesh: { block: "00/a.blk", file: "a", pathId: "9" } },
    ]);
  });
});
