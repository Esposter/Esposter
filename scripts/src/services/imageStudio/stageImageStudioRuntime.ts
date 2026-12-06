import { ORT_WASM_PART_NAMES } from "#src/services/imageStudio/constants";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Cuts the installed runtime's wasm into the parts the page joins, each under the hosted object cap. The names carry no
// Version: an object is named by its bytes, so a new runtime publishes new objects under the same names
export const stageImageStudioRuntime = async (wasmPath: string, productDirectory: string): Promise<void> => {
  const wasm = await readFile(wasmPath);
  const partBytes = Math.ceil(wasm.byteLength / ORT_WASM_PART_NAMES.length);
  await mkdir(productDirectory, { recursive: true });
  await Promise.all(
    ORT_WASM_PART_NAMES.map((name, index) =>
      writeFile(join(productDirectory, name), wasm.subarray(index * partBytes, (index + 1) * partBytes)),
    ),
  );
};
