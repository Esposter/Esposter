import { GENSHIN_WORLD_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

export interface SceneSize {
  // The bytes of the built modules the scene code reaches, each gzipped on its own, summed
  gzipBytes: number;
  // The gzipped bytes of the TresJS packages' built files the scene code imports, summed, which the swap removes
  tresGzipBytes: number;
  // Every bare package the scene modules import from, the TresJS packages among them
  externalPackages: string[];
  // The built modules the scene code reaches, counted from the modules that import a TresJS package
  moduleCount: number;
  // The modules that import a TresJS package directly, the roots the reach starts from
  tresModuleCount: number;
}

const DIST_DIRECTORY = join(GENSHIN_WORLD_DIRECTORY, "dist");
// A static import, a re-export, or a dynamic one, with its specifier either relative or bare
const IMPORT_SPECIFIER_REGEX = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)"([^"]+)"/gu;
const TRES_PACKAGE_PREFIX = "@tresjs/";

const readSpecifiers = (source: string): string[] =>
  [...source.matchAll(IMPORT_SPECIFIER_REGEX)].map(([, specifier = ""]) => specifier);

// The scene code: every built module of genshin-world that imports a TresJS package, with every module it reaches
// Through relative imports, each gzipped on its own. The build's own output is read, as the bundle sizes record reads
// It, so the package is built first
export const measureSceneSize = async (): Promise<SceneSize> => {
  if (!existsSync(DIST_DIRECTORY))
    throw new InvalidOperationError(Operation.Read, DIST_DIRECTORY, "not built; run the package's build first");
  const modulePaths = (await readdir(DIST_DIRECTORY, { recursive: true }))
    .map(String)
    .filter((path) => path.endsWith(".js"))
    .map((path) => join(DIST_DIRECTORY, path));
  const sources = new Map<string, string>();
  for (const path of modulePaths) sources.set(path, await readFile(path, "utf8"));
  const roots = modulePaths.filter((path) =>
    readSpecifiers(sources.get(path) ?? "").some((specifier) => specifier.startsWith(TRES_PACKAGE_PREFIX)),
  );
  const reached = new Set<string>(roots);
  const queue = [...roots];
  const externalPackages = new Set<string>();
  while (queue.length > 0) {
    const path = queue.pop() ?? "";
    for (const specifier of readSpecifiers(sources.get(path) ?? "")) {
      if (!specifier.startsWith(".")) {
        externalPackages.add(specifier);
        continue;
      }
      const target = [
        join(dirname(path), specifier),
        join(dirname(path), `${specifier}.js`),
        join(dirname(path), specifier, "index.js"),
      ].find((candidate) => sources.has(candidate));
      if (target !== undefined && !reached.has(target)) {
        reached.add(target);
        queue.push(target);
      }
    }
  }
  let gzipBytes = 0;
  for (const path of reached) gzipBytes += gzipSync(sources.get(path) ?? "").length;
  // Each TresJS package the scene code imports is counted by its whole built output, since the scene code reaches it
  // Through the package's entry and the swap removes all of it
  const requireFromWorld = createRequire(join(GENSHIN_WORLD_DIRECTORY, "package.json"));
  const tresPackageDirectories = new Set(
    [...externalPackages]
      .filter((specifier) => specifier.startsWith(TRES_PACKAGE_PREFIX))
      .map((specifier) =>
        dirname(requireFromWorld.resolve(`${specifier.split("/").slice(0, 2).join("/")}/package.json`)),
      ),
  );
  let tresGzipBytes = 0;
  for (const directory of tresPackageDirectories)
    for (const file of await readdir(join(directory, "dist"), { recursive: true }))
      if (file.endsWith(".js")) tresGzipBytes += gzipSync(await readFile(join(directory, "dist", file))).length;
  return {
    externalPackages: [...externalPackages].toSorted(),
    gzipBytes,
    moduleCount: reached.size,
    tresGzipBytes,
    tresModuleCount: roots.length,
  };
};
