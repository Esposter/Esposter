import type { GeneratedFileCheck } from "#src/models/precheck/GeneratedFileCheck";

import { generateBarrelLines } from "#src/services/precheck/generateBarrelLines";
import { getBarrelFindings } from "#src/services/precheck/getBarrelFindings";
import { getExpectedLines } from "#src/services/precheck/getExpectedLines";
import { getLazyDirectories } from "#src/services/precheck/getLazyDirectories";
import { readSourceBarrels } from "#src/services/precheck/readSourceBarrels";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { ExportsGeneration, getSubpathExclusions } from "@esposter/configuration";
import { BARREL_FILE, COMPONENTS_DIRECTORY, SOURCE_DIRECTORY_NAME } from "@esposter/configuration/constants";
import { generateExports } from "@esposter/configuration/generate-exports";
import { readExportsGeneration } from "@esposter/configuration/read-exports-generation";
import { readPackageManifest } from "@esposter/configuration/read-package-manifest";
import { join } from "node:path";

// One package's barrels against what its generator writes, rewritten where they differ. A barrel is build output every
// Checkout ignores and no push carries, so a stale one is regenerated rather than reported
export const checkBarrel = (packageDirectory: string): GeneratedFileCheck => {
  const packageRoot = join(REPOSITORY_ROOT, packageDirectory);
  const sourceDirectory = join(packageRoot, SOURCE_DIRECTORY_NAME);
  const barrelLabel = `${packageDirectory}/${SOURCE_DIRECTORY_NAME}/${BARREL_FILE}`;
  const componentsLabel = `${packageDirectory}/${SOURCE_DIRECTORY_NAME}/${COMPONENTS_DIRECTORY}/${BARREL_FILE}`;
  const exportsGeneration = readExportsGeneration(packageRoot);
  // A package that generates no barrel has none to compare
  if (exportsGeneration === ExportsGeneration.None) return { findings: [], regenerated: [] };
  const currentLines = readSourceBarrels(sourceDirectory);
  // The barrels are compared without the modules the package's subpath arms name, which its build leaves out of them
  const excludedPaths = getSubpathExclusions(readPackageManifest(packageRoot));
  const fullLines = generateBarrelLines(sourceDirectory, exportsGeneration, excludedPaths);
  const lazyDirectories = getLazyDirectories(fullLines.source, currentLines.source);
  // The component barrel leaves out its own lazy directories, which the source barrel does not name, so they are read
  // Off the component lines the current barrel holds, and the generator is handed them under `components`
  const lazyComponentDirectories = getLazyDirectories(fullLines.components, currentLines.components);
  const staleLines = [
    ...getBarrelFindings(barrelLabel, getExpectedLines(fullLines.source, lazyDirectories), currentLines.source),
    ...getBarrelFindings(
      componentsLabel,
      getExpectedLines(fullLines.components, lazyComponentDirectories),
      currentLines.components,
    ),
  ];
  if (staleLines.length === 0) return { findings: [], regenerated: [] };
  generateExports(packageRoot, exportsGeneration, [
    ...excludedPaths,
    ...lazyDirectories,
    ...lazyComponentDirectories.map((directory) => join(COMPONENTS_DIRECTORY, directory)),
  ]);
  return {
    findings: [],
    regenerated: exportsGeneration === ExportsGeneration.Vue ? [barrelLabel, componentsLabel] : [barrelLabel],
  };
};
