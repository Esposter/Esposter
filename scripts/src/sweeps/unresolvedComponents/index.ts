import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { getUnresolvedComponentTags } from "#src/services/sweeps/unresolvedComponents/getUnresolvedComponentTags";
import { readNuxtComponentNames } from "#src/services/sweeps/unresolvedComponents/readNuxtComponentNames";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Prints rather than exits non-zero, like the other sweep scans. The registry is the build's, so run `pnpm dev` or
// `pnpm build` in apps/web first; a missing registry throws instead of reading as clean.
await runCommand(
  defineCommand({
    meta: {
      description: "Print each template tag in the app that names no imported, declared or Nuxt-registered component",
      name: "ai:sweep:unresolved-components",
    },
    run: () => {
      const registry = readNuxtComponentNames();
      for (const path of readSweepFilePaths("apps/web/app/*.vue")) {
        const text = readFileSync(resolve(REPOSITORY_ROOT, path), "utf8");
        for (const { line, tag } of getUnresolvedComponentTags(text, registry))
          console.info(`${path}:${line}  <${tag}>`);
      }
    },
  }),
);
