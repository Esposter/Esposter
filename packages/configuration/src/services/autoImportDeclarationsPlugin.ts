import type { builtinPresets } from "unimport";
import type { Plugin } from "vite";

import { generateDeclarations } from "#src/services/generateDeclarations";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// The ambient file a package's tsconfig includes, beside its manifest. unplugin-auto-import would write it too, but it
// Prepends its own header, with eslint, prettier, oxlint, oxfmt and biome directives in it. Only oxlint reads this
// File, and it passes the body, so the header carries no directive for it. The other tools do not read this file, so
// A directive for them would only silence nothing, and the lint toolchain test reads it as a finding. The body is
// `unimport`'s declarations for the same presets. Its type re-exports are written here instead, since unimport's carry
// A suppression and an unsorted name list that the lint reads as findings
export const AUTO_IMPORT_DECLARATIONS_FILE = "auto-imports.d.ts";
// Written at each build start from the presets the transform injects, so the declarations and the injected imports
// Cannot drift apart. The transform's own `dts` is off for this reason. The file goes to Vite's resolved root, which is
// The package's own folder even when the root Vitest run loads it as a project from the repository root. A tsdown build
// Has no Vite config, and pnpm runs it in the package's folder, so its working directory is that root
export const autoImportDeclarationsPlugin = (
  presets: readonly (keyof typeof builtinPresets)[],
  ignored: readonly string[],
): Plugin => {
  let root = process.cwd();
  return {
    async buildStart() {
      const declarations = await generateDeclarations(presets, ignored);
      await writeFile(resolve(root, AUTO_IMPORT_DECLARATIONS_FILE), declarations);
    },
    configResolved(config) {
      root = config.root;
    },
    name: "auto-import-declarations",
  };
};
