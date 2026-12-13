import { readMirroredGameDataFile } from "#scripts/gameData/mirror/readMirroredGameDataFile";
import { flushReads } from "#src/services/shared/flushReads.test";
import { HOSTED_ASSETS_LOCAL_BASE_URL } from "hosted-assets";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#scripts/gameData/mirror/readMirroredGameDataFile"), () => ({
  readMirroredGameDataFile: vi.fn<typeof readMirroredGameDataFile>(),
}));

// Settles two turns of the event loop after it is called, one turn past the single turn a pass of the helper waits
// For before it returns, so a helper that does not wait for the read returns while it is still in flight
const settleLate = (): Promise<void> =>
  new Promise<void>((resolve) => {
    setTimeout(() => {
      setTimeout(resolve, 0);
    }, 0);
  });

describe("setupGameDataFetch", () => {
  const hash = "0".repeat(64);
  const bytes = Buffer.from("a");

  test("a suite that loads a hosted object runs offline", async () => {
    expect.hasAssertions();

    vi.mocked(readMirroredGameDataFile).mockResolvedValueOnce(bytes);

    const response = await fetch(`${HOSTED_ASSETS_LOCAL_BASE_URL}/dungeons/${hash}.png`);

    expect(readMirroredGameDataFile).toHaveBeenCalledExactlyOnceWith(`dungeons/${hash}.png`, hash);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(new Uint8Array(await response.arrayBuffer())).toStrictEqual(new Uint8Array(bytes));
  });

  test("flushReads returns only once a mirrored read that resolves late has landed", async () => {
    expect.hasAssertions();

    let landed = false;
    vi.mocked(readMirroredGameDataFile).mockImplementationOnce(async () => {
      await settleLate();
      landed = true;
      return bytes;
    });

    const responded = fetch(`${HOSTED_ASSETS_LOCAL_BASE_URL}/dungeons/${hash}.png`);
    await flushReads();

    expect(landed).toBe(true);
    expect((await responded).headers.get("Content-Type")).toBe("image/png");
  });
});
