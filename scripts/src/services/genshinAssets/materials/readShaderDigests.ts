import { exportShaderFiles } from "#src/services/genshinAssets/shared/exportShaderFiles";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm } from "node:fs/promises";

// The SHA-256 of a shader's raw export, which tells it from the others of its block, exported as nameless as it is. A
// Shader sharing its file with another is read with it, since an export does not say which of the two it is
export const readShaderDigests = async (shaderPathId: string): Promise<Set<string>> => {
  const directory = await createTempDirectory("shader-digests-");
  return withFinalizerAsync(
    async () => {
      const files = await exportShaderFiles(new Set([shaderPathId]), directory);
      return new Set(await Promise.all(files.flatMap(({ paths }) => paths.map((path) => getFileSha256(path)))));
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
