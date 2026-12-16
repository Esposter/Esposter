import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { VerifyOutcome } from "#src/models/genshinParity/reference/VerifyOutcome";
import { cutRecordingFrame } from "#src/services/genshinParity/reference/cutRecordingFrame";
import { verifyReferences } from "#src/services/genshinParity/reference/verifyReferences";
import { resolveFfmpeg } from "#src/services/recreation/video/resolveFfmpeg";
import { runFfmpeg } from "#src/services/recreation/video/runFfmpeg";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { getResultAsync } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { spawnSync } from "@esposter/shared-node/child-process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";

// The check runs FFmpeg on a synthetic video, so it is skipped where the FFmpeg that `runFfmpeg` resolves cannot run
const ffmpegStatus = (await getResultAsync(resolveFfmpeg)).match(
  (ffmpegPath) => spawnSync(ffmpegPath, ["-version"]).status,
  () => undefined,
);

describe.skipIf(ffmpegStatus !== 0)(verifyReferences, () => {
  const recordingName = `${TEST_FILENAME}.mp4`;
  const recordingSource = `${recordingName} at 1s`;
  let directory: string;

  // Cuts a reference of the synthetic recording's frame at one second, under the id it is given
  const cutReference = (referenceId: string): Promise<void> =>
    cutRecordingFrame(
      { file: recordingName, second: 1 },
      join(directory, recordingName),
      join(directory, `${referenceId}.png`),
    );
  const verifyAgainst = (references: Record<string, ParityReference>) =>
    verifyReferences(references, directory, (referenceId) => Promise.resolve(join(directory, `${referenceId}.png`)));

  beforeAll(async () => {
    directory = createTempDirectorySync("a-");
    await runFfmpeg([
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=320x240:rate=10:duration=3",
      "-c:v",
      "mpeg4",
      join(directory, recordingName),
    ]);
  });

  afterAll(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("passes a reference cut from the frame its source names", async () => {
    expect.hasAssertions();

    await cutReference(TEST_FILENAME);

    await expect(
      verifyAgainst({ [TEST_FILENAME]: { screen: "screen", source: recordingSource } }),
    ).resolves.toStrictEqual([
      { id: TEST_FILENAME, message: "0.00% mean difference over 320×240", outcome: VerifyOutcome.Pass },
    ]);
  });

  test("fails a reference of a different picture", async () => {
    expect.hasAssertions();

    await runFfmpeg(["-f", "lavfi", "-i", "color=c=white:s=320x240", "-frames:v", "1", join(directory, "b.png")]);

    expect(
      (await verifyAgainst({ b: { screen: "screen", source: recordingSource } })).map(({ outcome }) => outcome),
    ).toStrictEqual([VerifyOutcome.Fail]);
  });

  test("fails a region that falls outside its reference's file", async () => {
    expect.hasAssertions();

    await cutReference("c");

    await expect(
      verifyAgainst({
        c: { region: { height: 240, width: 400, x: 0, y: 0 }, screen: "screen", source: recordingSource },
      }),
    ).resolves.toStrictEqual([
      { id: "c", message: "region 400×240 at 0, 0, outside its 320×240 file", outcome: VerifyOutcome.Fail },
    ]);
  });

  test("skips a reference whose recording is not on disk and names a wiki reference as not checkable", async () => {
    expect.hasAssertions();

    // A recording nested under a folder that does not exist, so it is not on disk
    const absentSource = `${TEST_FILENAME}/${recordingName} at 1s`;
    await cutReference("d");

    expect(
      (
        await verifyAgainst({
          d: { screen: "screen", source: absentSource },
          e: { screen: "screen", wikiTitle: TEST_FILENAME },
        })
      ).map(({ id, outcome }) => ({ id, outcome })),
    ).toStrictEqual([
      { id: "d", outcome: VerifyOutcome.Skipped },
      { id: "e", outcome: VerifyOutcome.NotCheckable },
    ]);
  });
});

// These checks return before any frame is cut, so they need no FFmpeg
describe(verifyReferences, () => {
  let directory: string;
  let corruptPath: string;
  let missingPath: string;

  beforeEach(() => {
    directory = createTempDirectorySync("a-");
    missingPath = join(directory, "a.webp");
    corruptPath = join(directory, "b.webp");
    writeFileSync(corruptPath, "a");
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("gives every other reference its verdict when one reference's check throws", async () => {
    expect.hasAssertions();

    const reference: ParityReference = { screen: "a", source: "a.mp4 at 1s" };

    expect(
      (
        await verifyReferences({ a: reference, b: reference }, directory, (referenceId) =>
          Promise.resolve(referenceId === "a" ? corruptPath : missingPath),
        )
      ).map(({ id, outcome }) => ({ id, outcome })),
    ).toStrictEqual([
      { id: "a", outcome: VerifyOutcome.Fail },
      { id: "b", outcome: VerifyOutcome.Fail },
    ]);
  });
});
