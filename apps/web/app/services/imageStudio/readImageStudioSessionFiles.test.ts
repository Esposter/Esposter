import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE, ORT_WASM_PART_KEYS } from "#src/services/imageStudio/constants";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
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

  // A runtime bump leaves the published parts behind its bundled glue, which no page load survives. Restore the folder
  // With `hosted-assets pull image-studio --all`, run `image-studio runtime`, then publish
  test("the committed lock holds the installed runtime's wasm", async () => {
    expect.hasAssertions();

    const wasm = await readFile(
      createRequire(import.meta.url).resolve("onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm"),
    );
    const partBytes = Math.ceil(wasm.byteLength / ORT_WASM_PART_KEYS.length);

    expect(
      ORT_WASM_PART_KEYS.map((key) => imageStudioLock.objects[`${IMAGE_STUDIO_SCOPE}/${key}`]?.sha256),
    ).toStrictEqual(
      ORT_WASM_PART_KEYS.map((_key, index) =>
        createHash("sha256")
          .update(wasm.subarray(index * partBytes, (index + 1) * partBytes))
          .digest("hex"),
      ),
    );
  });
});
