import { checkExcluded } from "#src/services/checkExcluded";
import { COMPONENTS_DIRECTORY, NON_SOURCE_SUFFIXES } from "#src/services/constants";
import { getComponentName } from "#src/services/getComponentName";
import { writeBarrel } from "#src/services/writeBarrel";
import { globSync } from "node:fs";
import { join } from "node:path";

// Every component at any depth, named by its path as Nuxt names the app's (`getComponentName`); two of one name are two
// Exports of one name, which the build rejects rather than letting one shadow the other. A component a barrel leaves
// Out is left out as its source module is, since its barrel line would load it with the entry. A component only a test
// Mounts is named `*.test.vue` and is left out the same way: a test host in the barrel ships in the public build
export const generateComponentBarrel = (sourceDirectory: string, excludedPaths: string[]): void => {
  const directory = join(sourceDirectory, COMPONENTS_DIRECTORY);
  writeBarrel(
    directory,
    globSync("**/*.vue", { cwd: directory })
      .map((path) => path.replaceAll("\\", "/"))
      .filter(
        (path) =>
          !NON_SOURCE_SUFFIXES.some((suffix) => path.endsWith(suffix)) &&
          !checkExcluded(`${COMPONENTS_DIRECTORY}/${path}`, excludedPaths),
      ),
    (path) => `export { default as ${getComponentName(path)} } from "./${path}";`,
  );
};
