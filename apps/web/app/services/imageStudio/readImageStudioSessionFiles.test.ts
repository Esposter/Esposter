import type { HostedAssetLock } from "hosted-assets";

import { ORT_WASM_PART_KEYS } from "#src/services/imageStudio/constants";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
import { describe, expect, test } from "vitest";

describe(readImageStudioSessionFiles, () => {
  const origin = "https://a";
  // The names the converter writes a build under: each graph, the shards it reads by bare file name and the tokenizer
  const modelFiles = [
    "decoder.onnx",
    "decoder-0000.bin",
    "denoiser.onnx",
    "denoiser-0000.bin",
    "text_encoder.onnx",
    "text_encoder-0000.bin",
    "tokenizer.json",
  ].map((name) => `z-image-turbo/${name}`);
  const lock: HostedAssetLock = {
    indexes: {},
    objects: Object.fromEntries(
      [...modelFiles, ...ORT_WASM_PART_KEYS].map((key) => [
        `image-studio/${key}`,
        { bytes: 1, extension: ".bin", scope: "image-studio", sha256: "0".repeat(64) },
      ]),
    ),
  };

  test("reads a published build, handing each graph its shards under the names the graph refers to them by", () => {
    expect.hasAssertions();

    const files = readImageStudioSessionFiles(origin, lock);

    expect(
      [files?.decoder, files?.denoiser, files?.textEncoder].map((graph) => graph?.externalData.map(({ path }) => path)),
    ).toStrictEqual([["decoder-0000.bin"], ["denoiser-0000.bin"], ["text_encoder-0000.bin"]]);
  });

  // The converter's names and the page's meet only in the published lock, which no other test reads
  test("the committed lock names every file the page loads", () => {
    expect.hasAssertions();

    const files = readImageStudioSessionFiles(origin, imageStudioLock);

    expect(
      [files?.decoder, files?.denoiser, files?.textEncoder].map((graph) => (graph?.externalData.length ?? 0) > 0),
    ).toStrictEqual([true, true, true]);
  });
});
