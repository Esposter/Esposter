import type { SharedExportFinding } from "#src/models/sweeps/sharedExportConsumers/SharedExportFinding";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { DIST_PATH_FRAGMENT } from "#src/services/sweeps/constants";
import { getNamedExports } from "#src/services/sweeps/getNamedExports";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { MINIMUM_CONSUMER_PACKAGES } from "#src/services/sweeps/sharedExportConsumers/constants";
import { getConsumerPackagePaths } from "#src/services/sweeps/sharedExportConsumers/getConsumerPackagePaths";
import { getIdentifiers } from "#src/services/sweeps/sharedExportConsumers/getIdentifiers";
import { getPackageIdentifiersMap } from "#src/services/sweeps/sharedExportConsumers/getPackageIdentifiersMap";
import { getPackagePath } from "#src/services/sweeps/sharedExportConsumers/getPackagePath";
import { readSource } from "#src/services/sweeps/sharedExportConsumers/readSource";
import { getSourceSpecifiers } from "@esposter/configuration";
import { resolve } from "node:path";

const SHARED_PACKAGE_PATH = "packages/shared";
const SHARED_SOURCE_PREFIX = `${SHARED_PACKAGE_PATH}/src/`;

// Every export of `packages/shared` that the ≥2-consumers rule does not earn a place there: named by one package
// Outside it and by nothing else in it, so it belongs beside that consumer; or named by nothing anywhere, so it is
// Dead. An export the package's other files name stays whatever the count — it is a piece of an export that does clear
// The threshold, and the rule is about packages, not files. The dead check is kept only for the files the barrel
// Re-exports, which knip's default run skips as entry exports; knip reports the rest's unused exports itself.
export const readSharedExportFindings = (): SharedExportFinding[] => {
  // The modules the package's barrel lists, read from the same rule that writes it, since the barrel itself is build
  // Output
  const barrelPaths = new Set(
    getSourceSpecifiers(resolve(REPOSITORY_ROOT, SHARED_PACKAGE_PATH, "src"), []).map(
      (specifier) => `${SHARED_SOURCE_PREFIX}${specifier}`,
    ),
  );
  const sharedFiles = readSweepFilePaths(`${SHARED_PACKAGE_PATH}/src/*.ts`)
    .filter((path) => !path.endsWith("index.ts"))
    .map((path) => readSource(path));
  const sharedSources = sharedFiles.filter(([path]) => !path.includes(".test."));
  // A suite of the package reads an export as much as a source file does: a fixture shared by one suite here
  // And one in a consumer is used internally, and a suite asserting through a helper keeps that helper home
  const sharedPathIdentifiersMap = new Map(sharedFiles.map(([path, text]) => [path, getIdentifiers(text)] as const));
  // Every file outside the defining package. `packages/shared` naming its own export is the library using itself,
  // So counting it would let one real consumer clear a threshold that asks for two.
  const packageIdentifiersMap = getPackageIdentifiersMap(
    readSweepFilePaths("*.ts", "*.vue")
      .filter((path) => !path.includes(DIST_PATH_FRAGMENT) && getPackagePath(path) !== SHARED_PACKAGE_PATH)
      .map((path) => readSource(path)),
  );

  return sharedSources.flatMap(([path, text]) =>
    getNamedExports(text).flatMap(({ name }) => {
      const consumerPackagePaths = getConsumerPackagePaths(name, packageIdentifiersMap);
      const isUsedInternally = sharedPathIdentifiersMap
        .entries()
        .some(([otherPath, identifiers]) => otherPath !== path && identifiers.has(name));
      if (consumerPackagePaths.length >= MINIMUM_CONSUMER_PACKAGES || isUsedInternally) return [];
      else if (consumerPackagePaths.length === 0 && !barrelPaths.has(path)) return [];
      else return [{ consumerPackagePath: consumerPackagePaths[0], name, path }];
    }),
  );
};
