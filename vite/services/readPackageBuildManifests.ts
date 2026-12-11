import type { PackageManifest } from "@esposter/configuration";

import { PACKAGES_DIRECTORY, ROOT_URL } from "#vite/services/constants";
import { readPackageManifest } from "@esposter/configuration/read-package-manifest";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const readPackageBuildManifests = (): { directory: string; manifest: PackageManifest }[] =>
  readdirSync(new URL(`${PACKAGES_DIRECTORY}/`, ROOT_URL)).flatMap((directory) => {
    // A folder with no manifest is no package: a deleted package's restored build output, or a checkout's leftovers
    const packageDirectory = fileURLToPath(new URL(`${PACKAGES_DIRECTORY}/${directory}/`, ROOT_URL));
    if (!existsSync(join(packageDirectory, "package.json"))) return [];

    const manifest = readPackageManifest(packageDirectory);
    return manifest.scripts?.build ? [{ directory, manifest }] : [];
  });
