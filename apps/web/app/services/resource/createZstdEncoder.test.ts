import { instantiateZstdEncoder } from "#src/services/resource/instantiateZstdEncoder";
import { readFile } from "node:fs/promises";
import { describe } from "vitest";

// The committed build, which the suite checks against the server's decoder and the bench times against node's libzstd
export const createZstdEncoder = async () =>
  instantiateZstdEncoder(await readFile(new URL("../../generated/zstd/zstd.wasm", import.meta.url)));

describe.todo("createZstdEncoder");
