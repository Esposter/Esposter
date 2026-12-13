import type { Music } from "genshin-engine";

import { loadMusicRecordings } from "#src/services/login/music/loadMusicRecordings";
import { readHostedAssetFile } from "hosted-assets";
import { describe, expect, test, vi } from "vitest";

vi.mock("#src/services/login/music/getLoginRecordingUrl", () => ({
  getLoginRecordingUrl: (_base: string, file: string) => file,
}));
vi.mock("hosted-assets", () => ({ readHostedAssetFile: vi.fn() }));

describe(loadMusicRecordings, () => {
  test("live playback keeps decoded recordings after a failure and offline scoring rejects the same failure", async () => {
    expect.hasAssertions();

    const buffer = {} as AudioBuffer;
    const context = { decodeAudioData: vi.fn().mockResolvedValue(buffer) } as unknown as BaseAudioContext;
    const recordings = [{ file: "a" }, { file: "b" }, { file: "a" }];
    const music = { segments: [{ voices: [{ instrument: { recordings } }] }] } as unknown as Music;
    const onError = vi.fn();
    vi.mocked(readHostedAssetFile).mockImplementation(async (file) => {
      if (file === "b") throw new Error("b");
      return new Blob();
    });

    const loaded = await loadMusicRecordings(context, music, "", onError);

    expect(loaded).toStrictEqual(new Map([["a", buffer]]));
    expect(onError).toHaveBeenCalledOnce();
    expect(readHostedAssetFile).toHaveBeenCalledTimes(2);
    await expect(loadMusicRecordings(context, music, "")).rejects.toThrow("b");
  });
});
