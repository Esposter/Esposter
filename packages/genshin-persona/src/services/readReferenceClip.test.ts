/* oxlint-disable no-restricted-imports -- exception: this package cannot depend on shared-node (a published plugin or
   the shared configuration), so its test keeps the operating system's temp folder */
import type { ClipDecoder } from "#src/models/ClipDecoder";
import type { PcmClip } from "#src/models/PcmClip";

import { VoiceLanguage } from "#src/models/VoiceLanguage";
import { VOICE_SAMPLE_RATE } from "#src/services/constants";
import { TEST_FILENAME } from "#src/services/constants.test";
import { cutReferenceClip } from "#src/services/cutReferenceClip";
import { getReferencePath } from "#src/services/getReferencePath";
import { readReferenceClip } from "#src/services/readReferenceClip";
import { readWikiReferenceClip } from "#src/services/readWikiReferenceClip";
import { resampleClip } from "#src/services/resampleClip";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/cutReferenceClip"), () => ({ cutReferenceClip: vi.fn<typeof cutReferenceClip>() }));
vi.mock(import("#src/services/getReferencePath"), () => ({ getReferencePath: vi.fn<typeof getReferencePath>() }));
vi.mock(import("#src/services/readWikiReferenceClip"), () => ({
  readWikiReferenceClip: vi.fn<typeof readWikiReferenceClip>(),
}));
vi.mock(import("#src/services/resampleClip"), () => ({ resampleClip: vi.fn<typeof resampleClip>() }));

describe(readReferenceClip, () => {
  const clip: PcmClip = { sampleRate: 1, samples: Float32Array.of(1) };
  let directory = "";
  let decode = vi.fn<ClipDecoder["decode"]>();
  let decoder: ClipDecoder = { decode, free: vi.fn<ClipDecoder["free"]>() };

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "genshin-persona-"));
    decode = vi.fn<ClipDecoder["decode"]>();
    decoder = { decode, free: vi.fn<ClipDecoder["free"]>() };
    vi.mocked(getReferencePath).mockReturnValue(join(directory, TEST_FILENAME));
    vi.mocked(cutReferenceClip).mockImplementation((_name, ownClip) => ownClip);
    vi.mocked(resampleClip).mockImplementation((ownClip) => ownClip);
    vi.mocked(readWikiReferenceClip).mockResolvedValue(clip);
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("a cached file that will not decode is fetched again", async () => {
    expect.hasAssertions();

    writeFileSync(join(directory, TEST_FILENAME), "");
    decode.mockResolvedValue(undefined);

    await expect(
      readReferenceClip(TEST_FILENAME, TEST_FILENAME, VoiceLanguage.English, decoder),
    ).resolves.toStrictEqual({ sampleRate: VOICE_SAMPLE_RATE, samples: clip.samples });
    expect(readWikiReferenceClip).toHaveBeenCalledTimes(1);
  });

  test("a cached file that decodes is read without a fetch", async () => {
    expect.hasAssertions();

    writeFileSync(join(directory, TEST_FILENAME), "");
    decode.mockResolvedValue(clip);

    await expect(
      readReferenceClip(TEST_FILENAME, TEST_FILENAME, VoiceLanguage.English, decoder),
    ).resolves.toStrictEqual({ sampleRate: VOICE_SAMPLE_RATE, samples: clip.samples });
    expect(readWikiReferenceClip).not.toHaveBeenCalled();
  });
});
