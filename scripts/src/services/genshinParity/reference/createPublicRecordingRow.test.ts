import { VideoSite } from "#src/models/recreation/video/VideoSite";
import { createPublicRecordingRow } from "#src/services/genshinParity/reference/createPublicRecordingRow";
import { describe, expect, test } from "vitest";

describe(createPublicRecordingRow, () => {
  const sha256 = "a".repeat(64);

  test("names a YouTube recording's public url by its id, with no range", () => {
    expect.hasAssertions();

    expect(
      createPublicRecordingRow({
        bytes: 1,
        id: "a",
        name: "a.mp4",
        sha256,
        site: VideoSite.Youtube,
        sourceFormat: "mp4",
      }),
    ).toStrictEqual({
      attribution: {},
      bytes: 1,
      name: "a.mp4",
      sha256,
      source: "https://www.youtube.com/watch?v=a",
      sourceFormat: "mp4",
    });
  });

  test("names a Bilibili recording's public page by its id", () => {
    expect.hasAssertions();

    expect(
      createPublicRecordingRow({
        bytes: 1,
        id: "b",
        name: "b.mkv",
        sha256,
        site: VideoSite.Bilibili,
        sourceFormat: "mkv",
      }).source,
    ).toBe("https://www.bilibili.com/video/b");
  });
});
