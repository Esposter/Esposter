import type { UserConfig } from "tsdown";

import { getPackagePatterns } from "#src/services/getPackagePatterns";
import { getTsdownConfigurationNode } from "#src/services/getTsdownConfigurationNode";
import { readPackageManifest } from "#src/services/readPackageManifest";
import { mergeConfig } from "tsdown";

const { dependencies, devDependencies } = readPackageManifest();
// The bootstrap package: private, never published, and its dist imports nothing but what its own manifest declares, so
// Everything stays external, `devDependencies` included.
const tsdownConfiguration: UserConfig = mergeConfig(getTsdownConfigurationNode(), {
  // The base derives `onlyImport` from the manifest's runtime dependency fields, and most of what this package's dist
  // Imports is a `devDependencies` entry, so the gate would reject it. `mergeConfig` replaces a colliding array
  // Outright rather than merging it — `plugins` is the one exception — so the whole list is stated here.
  deps: { neverBundle: true, onlyImport: getPackagePatterns(Object.keys({ ...dependencies, ...devDependencies })) },
  // The `oxfmt/`, `types/` and `vitest/` trees are published surface no bundle produces, and generating an
  // `exports` field is what encapsulates a package: without these, every `@esposter/configuration/oxfmt`
  // Import — the formatter's settings the root config and every
  // Generator read, the app's `types/global.d.ts` import and the Vue hook every Vitest worker imports all resolve to
  // Nothing. The formatter's and the generator's are raw TypeScript Node strips, so they resolve before this package
  // Built. Every project under `packages/` picks the augmentation up Through `tsconfig.base.json`'s own `include`;
  // The app is the one consumer outside that tree, and a specifier is the only way it can name the file without
  // Counting directories, so that file is the only one exported.
  exports: {
    customExports: {
      // The constants alone, for a script that needs one and would otherwise load every build and test helper the root
      // Barrel imports — most of a tooling script's startup. Raw TypeScript as the formatter's is, since the root
      // `vite.config.ts` that defines every package's build task reads it: a built copy left stale by a pull would
      // Fail that config's load, and with it the one task that rebuilds the copy
      "./constants": "./src/services/constants.ts",
      "./generate-barrels": "./src/services/generateBarrels.ts",
      "./generate-exports": "./src/services/generateExports.ts",
      "./oxfmt": "./oxfmt/oxfmtConfiguration.ts",
      "./read-exports-generation": "./src/services/readExportsGeneration.ts",
      "./read-package-manifest": "./src/services/readPackageManifest.ts",
      "./read-workspace-package-directories": "./src/services/readWorkspacePackageDirectories.ts",
      "./types/global.d.ts": "./types/global.d.ts",
      "./vitest/*": "./vitest/*",
    },
  },
});

export default tsdownConfiguration;
