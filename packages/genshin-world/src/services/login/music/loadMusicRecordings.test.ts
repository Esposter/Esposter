import type { Music } from "genshin-engine";

import { loadMusicRecordings } from "#src/services/login/music/loadMusicRecordings";
import { readHostedAssetFile } from "hosted-assets";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/login/music/getLoginRecordingUrl"), () => ({
  getLoginRecordingUrl: (_base: string, file: string) => file,
}));
vi.mock(import("hosted-assets"), () => ({ readHostedAssetFile: vi.fn<typeof readHostedAssetFile>() }));

describe(loadMusicRecordings, () => {
  test("live playback keeps decoded recordings after a failure and offline scoring rejects the same failure", async () => {
    expect.hasAssertions();

    const buffer = {} as AudioBuffer;
    const context = {
      decodeAudioData: vi.fn<BaseAudioContext["decodeAudioData"]>().mockResolvedValue(buffer),
    } as unknown as BaseAudioContext;
    const recordings = [{ file: "a" }, { file: "b" }, { file: "a" }];
    const music = { segments: [{ voices: [{ instrument: { recordings } }] }] } as unknown as Music;
    const onError = vi.fn<(error: Error) => void>();
    vi.mocked(readHostedAssetFile).mockImplementation((file) =>
      file === "b" ? Promise.reject(new Error("b")) : Promise.resolve(new Blob()),
    );

    const loaded = await loadMusicRecordings(context, music, "", onError);

    expect(loaded).toStrictEqual(new Map([["a", buffer]]));
    expect(onError).toHaveBeenCalledTimes(1);
    expect(readHostedAssetFile).toHaveBeenCalledTimes(2);
    await expect(loadMusicRecordings(context, music, "")).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: b]`);
  });
});
