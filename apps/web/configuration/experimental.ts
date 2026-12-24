import type { NuxtConfig } from "nuxt/schema";

export const experimental: NonNullable<NuxtConfig["experimental"]> = {
  // A module whose declared Nuxt range excludes the installed version stops the build. By default it is skipped with a
  // Warning alone, and every import it provides goes with it
  enforceModuleCompatibility: true,
  // @TODO: https://github.com/nuxt/nuxt/issues/36136
  // Under the entry import map a chunk imports `#entry`, so its hash never covers the entry's, yet Vite writes the
  // Entry's hashed name into the chunk's preload list after hashing: one file name ships different bytes across
  // Deploys, and an immutable cached copy then fails its subresource integrity check and the page never boots
  entryImportMap: false,
  typescriptPlugin: true,
};
