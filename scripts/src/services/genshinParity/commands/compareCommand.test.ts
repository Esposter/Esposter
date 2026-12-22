import type { ParityReferenceManifestRow } from "#src/models/genshinParity/reference/ParityReferenceManifestRow";
import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { ParityReferenceKind } from "#src/models/genshinParity/reference/ParityReferenceKind";
import { ParityReportRun } from "#src/models/genshinParity/reference/ParityReportRun";
import { genshinParityCommand } from "#src/services/genshinParity/commands/genshinParityCommand";
import { compareScreen } from "#src/services/genshinParity/reference/compareScreen";
import { DEFAULT_APPROVAL } from "#src/services/genshinParity/reference/constants";
import { writeParityScores } from "#src/services/genshinParity/reference/writeParityScores";
import { REFERENCE_MANIFEST_PATH } from "#src/services/genshinParity/shared/constants";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { getPlannedReferencePath } from "#src/services/genshinParity/shared/getPlannedReferencePath";
import { getReferencePlateFilePath } from "#src/services/genshinParity/shared/getReferencePlateFilePath";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { runCommand } from "citty";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/getReferencePlateFilePath"), { spy: true });
vi.mock(import("#src/services/genshinParity/reference/compareScreen"), () => ({
  compareScreen: vi.fn<typeof compareScreen>(),
}));
vi.mock(import("#src/services/genshinParity/page/startFreshPageServer"), () => ({
  startFreshPageServer: vi.fn<() => Promise<undefined>>(),
}));
// The committed image of each reference is the manifest's own file, which is on disk, so `compare --all` measures it
vi.mock(import("#src/services/genshinParity/shared/getPlannedReferencePath"), () => ({
  getPlannedReferencePath: vi.fn<(referenceId: string) => Promise<string>>(() =>
    Promise.resolve(REFERENCE_MANIFEST_PATH),
  ),
}));
// The manifest holds references a and b, whose images are measured from this path rather than fetched
vi.mock(import("#src/services/genshinParity/reference/readReferenceManifest"), () => ({
  readReferenceManifest: vi.fn<() => Promise<ParityReferenceManifestRow[]>>(() =>
    Promise.resolve([
      {
        attribution: {},
        bytes: 1,
        capturedAt: new Date(0).toISOString(),
        height: 1,
        id: "a",
        kind: ParityReferenceKind.Wiki,
        sha256: "0".repeat(64),
        sourceFormat: "webp",
        width: 1,
      },
      {
        attribution: {},
        bytes: 1,
        capturedAt: new Date(0).toISOString(),
        height: 1,
        id: "b",
        kind: ParityReferenceKind.RecordingFrame,
        plate: { bytes: 1, height: 1, sha256: "1".repeat(64), width: 1 },
        sha256: "0".repeat(64),
        sourceFormat: "webp",
        width: 1,
      },
    ]),
  ),
}));
vi.mock(import("#src/services/genshinParity/reference/writeParityScores"), () => ({
  writeParityScores: vi.fn<typeof writeParityScores>(),
}));
vi.mock(import("#src/services/genshinParity/shared/fetchReferences"), () => ({
  fetchReferences: vi.fn<() => Promise<void>>(),
}));
vi.mock(import("#src/services/genshinParity/shared/ParityReferenceMap"), () => ({
  ParityReferenceMap: {
    a: { screen: "a", wikiTitle: "a" },
    b: { plateSource: "a", screen: "b", source: "b" },
    c: { pending: "a", screen: "c" },
  } satisfies Record<string, ParityReference>,
}));

const cell = (column: number, error: number) => ({
  cell: [column, 0] as [number, number],
  error,
  ours: [1, 2, 3] as [number, number, number],
  reference: [4, 5, 6] as [number, number, number],
});

describe("compareCommand", () => {
  const loginDoorScore = { edgeScore: 0, flip: 0, layers: [], meanDifference: 0, screen: "a", toneDifference: 0 };

  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = undefined;
  });

  test("compares every scored reference and names a pending one as pending, scoring none of it", async () => {
    expect.hasAssertions();

    const error = vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.mocked(compareScreen).mockResolvedValue({
      cells: [],
      score: { edgeScore: 0, flip: 0, layers: [], meanDifference: 0, screen: "a", toneDifference: 0 },
    });
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "--all"] });

    expect(vi.mocked(compareScreen).mock.calls.map(([referenceId]) => referenceId)).toStrictEqual(["a"]);
    expect(error).toHaveBeenCalledWith("pending: a");
    expect(fetchReferences).not.toHaveBeenCalled();
  });

  test("prints each comparison as one JSON line naming as many worst cells as --cells asks for", async () => {
    expect.hasAssertions();

    const log = vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.mocked(compareScreen).mockResolvedValue({
      cells: [cell(0, 1), cell(1, 9), cell(2, 4)],
      score: { edgeScore: 0, flip: 0, layers: [], meanDifference: 3.456, screen: "a", toneDifference: 0 },
    });
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "a", "--cells", "2"] });

    expect(log).toHaveBeenLastCalledWith(
      JSON.stringify({ bar: DEFAULT_APPROVAL.bar, id: "a", score: 3.46, worst: [cell(1, 9), cell(2, 4)] }),
    );
  });

  test("writes a single reference's compare as a subset run, which never drops another row", async () => {
    expect.hasAssertions();

    vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.mocked(compareScreen).mockResolvedValue({ cells: [], score: loginDoorScore });
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "a"] });

    expect(vi.mocked(writeParityScores)).toHaveBeenLastCalledWith({ a: loginDoorScore }, ParityReportRun.Subset);
  });

  test("names a committed image that is missing, writes the run's scores and fails the run, rather than aborting it", async () => {
    expect.hasAssertions();

    const error = vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.mocked(getPlannedReferencePath).mockResolvedValueOnce(join(REPOSITORY_ROOT, "missing", "a.webp"));
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "--all"] });

    expect(vi.mocked(compareScreen)).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith("missing committed image: a: missing/a.webp");
    expect(vi.mocked(writeParityScores)).toHaveBeenLastCalledWith({}, ParityReportRun.Full);
    expect(process.exitCode).toBe(1);
  });

  test("fails the run when a comparison throws and still writes the next score", async () => {
    expect.hasAssertions();

    vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.mocked(getReferencePlateFilePath).mockReturnValueOnce(REFERENCE_MANIFEST_PATH);
    const score = { ...loginDoorScore, screen: "b" };
    vi.mocked(compareScreen)
      .mockRejectedValueOnce(new InvalidOperationError(Operation.Read, compareScreen.name, "a"))
      .mockResolvedValueOnce({ cells: [], score });
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "--all"] });

    expect(vi.mocked(writeParityScores)).toHaveBeenLastCalledWith({ b: score }, ParityReportRun.Full);
    expect(process.exitCode).toBe(1);
  });

  test("writes --all's compare as the full run, the one run that may drop a row", async () => {
    expect.hasAssertions();

    vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.mocked(compareScreen).mockResolvedValue({ cells: [], score: loginDoorScore });
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "--all"] });

    expect(vi.mocked(writeParityScores)).toHaveBeenLastCalledWith({ a: loginDoorScore }, ParityReportRun.Full);
  });

  test("names a committed plate that is missing, scores the others, and fails the run", async () => {
    expect.hasAssertions();

    const error = vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.spyOn(console, "log").mockReturnValue(undefined);
    vi.mocked(compareScreen).mockResolvedValue({ cells: [], score: loginDoorScore });
    await runCommand(genshinParityCommand, { rawArgs: ["compare", "--all"] });

    expect(vi.mocked(compareScreen).mock.calls.map(([referenceId]) => referenceId)).toStrictEqual(["a"]);
    expect(error).toHaveBeenCalledWith(
      `missing committed image: b: ${toRepositoryPath(getReferencePlateFilePath("b"))}`,
    );
    expect(vi.mocked(writeParityScores)).toHaveBeenLastCalledWith({ a: loginDoorScore }, ParityReportRun.Full);
    expect(process.exitCode).toBe(1);
  });
});
