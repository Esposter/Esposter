import type { writeParityScores } from "#src/services/genshinParity/reference/writeParityScores";
import type { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import type { spawnSync as baseSpawnSync } from "@esposter/shared-node/child-process";

import { ApprovalStatus } from "#src/models/genshinParity/reference/ApprovalStatus";
import { listFixtureScreens } from "#src/services/genshinParity/fixtures/listFixtureScreens";
import { approveReference } from "#src/services/genshinParity/reference/approveReference";
import { readReferenceManifest } from "#src/services/genshinParity/reference/readReferenceManifest";
import { readScore } from "#src/services/genshinParity/reference/readScore";
import { GENSHIN_WORLD_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { getFixtureImageName } from "genshin-interface/getFixtureImageName";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/fetchReferences"), () => ({
  fetchReferences: vi.fn<typeof fetchReferences>(),
}));
vi.mock(import("#src/services/genshinParity/reference/readReferenceManifest"), () => ({
  readReferenceManifest: vi.fn<typeof readReferenceManifest>(),
}));
vi.mock(import("#src/services/genshinParity/fixtures/listFixtureScreens"), () => ({
  listFixtureScreens: vi.fn<typeof listFixtureScreens>(),
}));
vi.mock(import("#src/services/genshinParity/reference/readScore"), () => ({ readScore: vi.fn<typeof readScore>() }));
vi.mock(import("#src/services/genshinParity/reference/writeParityScores"), () => ({
  writeParityScores: vi.fn<typeof writeParityScores>(),
}));
vi.mock(import("#src/services/genshinParity/shared/getReferencePath"), () => ({
  getReferencePath: vi.fn<typeof getReferencePath>(),
}));
const { spawnSync } = vi.hoisted(() => ({ spawnSync: vi.fn<typeof baseSpawnSync>() }));

vi.mock(import("@esposter/shared-node/child-process"), () => ({
  spawnSync: spawnSync as unknown as typeof baseSpawnSync,
}));

describe(approveReference, () => {
  // The reference in ParityReferenceMap whose screen the fixture row names
  const referenceId = "archive-screen";
  const screen = "ArchiveScreen";
  const componentsDirectory = join(GENSHIN_WORLD_DIRECTORY, "src", "components");
  let directory: string;
  let imagePath: string;

  beforeEach(() => {
    directory = createTempDirectorySync("approve-reference-test-");
    imagePath = join(directory, `${getFixtureImageName("")}.png`);
    vi.mocked(readReferenceManifest).mockResolvedValue([]);
    // The row's directory is the temporary folder, relative to the components folder the approve resolves it against
    vi.mocked(listFixtureScreens).mockResolvedValue([
      { directory: relative(componentsDirectory, directory), name: screen, variant: "" },
    ] as never);
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  // A run that writes the image and exits 0, then a run that writes another and exits 1, as a refused approve does
  const arrangeRefusedRun = () => {
    vi.mocked(spawnSync)
      .mockImplementationOnce(() => {
        writeFileSync(imagePath, "b");
        return { status: 0 } as never;
      })
      .mockImplementationOnce(() => {
        writeFileSync(imagePath, "c");
        return { status: 1 } as never;
      });
  };

  // Each suite run writes the image as its settled frame, as `-u` does, before it exits
  test("puts back the image it found when a run after an earlier written one exits non-zero", async () => {
    expect.hasAssertions();

    writeFileSync(imagePath, "a");
    arrangeRefusedRun();

    await expect(approveReference(referenceId)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Update, name: ArchiveScreen, the visual suite exited 1]`,
    );
    expect(readFileSync(imagePath, "utf8")).toBe("a");
  });

  test("removes the image a refused approve wrote when there was none before", async () => {
    expect.hasAssertions();

    arrangeRefusedRun();

    await expect(approveReference(referenceId)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Update, name: ArchiveScreen, the visual suite exited 1]`,
    );
    expect(existsSync(imagePath)).toBe(false);
    expect(fetchReferences).not.toHaveBeenCalled();
  });

  // A filter matching no title skips every case and still exits 0
  test("refuses a run that drew no image, and puts back the image it found", async () => {
    expect.hasAssertions();

    writeFileSync(imagePath, "a");
    vi.mocked(spawnSync).mockReturnValue({ status: 0 } as never);

    await expect(approveReference(referenceId)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Update, name: ArchiveScreen, the visual suite drew no image of it]`,
    );
    expect(readFileSync(imagePath, "utf8")).toBe("a");
  });

  // A subscreen's image is written whatever its compare scores, and its status against the bar is printed beside it
  const arrangeSubscreen = (meanDifference: number) => {
    vi.mocked(readReferenceManifest).mockResolvedValue([{ id: "character-artifacts" }] as never);
    vi.mocked(listFixtureScreens).mockResolvedValue([
      { directory: relative(componentsDirectory, directory), name: "CharacterScreen", variant: "artifacts" },
    ] as never);
    vi.mocked(readScore).mockResolvedValue({ flip: 0, meanDifference } as never);
    vi.mocked(spawnSync).mockImplementation(() => {
      writeFileSync(join(directory, `${getFixtureImageName("artifacts")}.png`), "a");
      return { status: 0 } as never;
    });
  };

  const expectApprovalStatus = async (meanDifference: number, status: ApprovalStatus) => {
    arrangeSubscreen(meanDifference);
    const log = vi.spyOn(console, "log").mockReturnValue(undefined);

    await approveReference("character-artifacts", "artifacts");

    expect(readFileSync(join(directory, `${getFixtureImageName("artifacts")}.png`), "utf8")).toBe("a");
    expect(log).toHaveBeenCalledWith(expect.stringContaining(status));
  };

  test("compare clears the bar", async () => {
    expect.hasAssertions();

    await expectApprovalStatus(0, ApprovalStatus.WithinBar);
  });

  test("compare does not clear the bar", async () => {
    expect.hasAssertions();

    await expectApprovalStatus(50, ApprovalStatus.OverBar);
  });
});
