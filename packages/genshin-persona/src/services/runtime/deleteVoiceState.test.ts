import { connectVoiceServer } from "#src/services/connectVoiceServer";
import { VOICE_LOG_PATH } from "#src/services/constants";
import { deleteVoiceState } from "#src/services/runtime/deleteVoiceState";
import { rmSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/connectVoiceServer"), () => ({ connectVoiceServer: vi.fn<typeof connectVoiceServer>() }));
vi.mock(import("node:fs"), () => ({ rmSync: vi.fn<typeof rmSync>() }));

describe(deleteVoiceState, () => {
  test("teardown removes the voice state", async () => {
    expect.hasAssertions();

    await deleteVoiceState();

    expect(connectVoiceServer).toHaveBeenCalledTimes(1);
    expect(rmSync).toHaveBeenCalledWith(VOICE_LOG_PATH, {
      force: true,
      maxRetries: 10,
      recursive: true,
      retryDelay: 200,
    });
  });
});
