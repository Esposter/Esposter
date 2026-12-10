import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE } from "#src/services/imageStudio/constants";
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
    "encoder.onnx",
    "encoder-0000.bin",
    "text_encoder.onnx",
    "text_encoder-0000.bin",
    "tokenizer.json.gz",
  ].map((name) => `neta-lumina/${name}`);
  // The runtime's wasm parts, in the order they join into the installed file
  const ortWasmParts = [
    "ort-wasm-simd-threaded.asyncify.part0of2.wasm",
    "ort-wasm-simd-threaded.asyncify.part1of2.wasm",
  ];
  // Listed backwards, so the order the reader hands the parts over is its own and not the lock's
  const lock: HostedAssetLock = {
    indexes: {},
    objects: Object.fromEntries(
      [...modelFiles, ...ortWasmParts.toReversed()].map((key) => [
        `${IMAGE_STUDIO_SCOPE}/${key}`,
        { bytes: 1, extension: ".bin", scope: IMAGE_STUDIO_SCOPE, sha256: "0".repeat(64) },
      ]),
    ),
  };

  test("reads a published build, handing each graph its shards under the names the graph refers to them by", () => {
    expect.hasAssertions();

    const files = readImageStudioSessionFiles(origin, lock);

    expect(
      [files?.decoder, files?.denoiser, files?.encoder, files?.textEncoder].map((graph) =>
        graph?.externalData.map(({ path }) => path),
      ),
    ).toStrictEqual([["decoder-0000.bin"], ["denoiser-0000.bin"], ["encoder-0000.bin"], ["text_encoder-0000.bin"]]);
  });

  test("hands the runtime's wasm parts over in the order they join", () => {
    expect.hasAssertions();

    const files = readImageStudioSessionFiles(origin, lock);

    expect(files?.wasmParts.map(({ path }) => path)).toStrictEqual(ortWasmParts);
  });

  test("the page refuses a partial runtime", () => {
    expect.hasAssertions();

    const partialLock: HostedAssetLock = {
      indexes: {},
      objects: Object.fromEntries(
        [...modelFiles, ...ortWasmParts.slice(0, 1)].map((key) => [
          `${IMAGE_STUDIO_SCOPE}/${key}`,
          { bytes: 1, extension: ".bin", scope: IMAGE_STUDIO_SCOPE, sha256: "0".repeat(64) },
        ]),
      ),
    };

    expect(readImageStudioSessionFiles(origin, partialLock)).toBeUndefined();
  });

  // The converter's names and the page's meet only in the published lock, which no other test reads
  test("the committed lock names every file the page loads", () => {
    expect.hasAssertions();

    const files = readImageStudioSessionFiles(origin, imageStudioLock);

    expect(
      [files?.decoder, files?.denoiser, files?.encoder, files?.textEncoder].map(
        (graph) => (graph?.externalData.length ?? 0) > 0,
      ),
    ).toStrictEqual([true, true, true, true]);
  });

  // A runtime bump leaves the published parts behind its bundled glue, which no page load survives. Restore the folder
  // With `hosted-assets pull image-studio --all`, run `image-studio runtime`, then publish
  test("the committed lock holds the installed runtime's wasm", async () => {
    expect.hasAssertions();

    const wasm = await readFile(
      createRequire(import.meta.url).resolve("onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm"),
    );
    const partBytes = Math.ceil(wasm.byteLength / ortWasmParts.length);

    expect(ortWasmParts.map((key) => imageStudioLock.objects[`${IMAGE_STUDIO_SCOPE}/${key}`]?.sha256)).toStrictEqual(
      ortWasmParts.map((_key, index) =>
        createHash("sha256")
          .update(wasm.subarray(index * partBytes, (index + 1) * partBytes))
          .digest("hex"),
      ),
    );
  });
});
