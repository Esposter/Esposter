import { GENSHIN_WORLD_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

export interface SceneSize {
  // Every bare package the scene modules import from, the TresJS packages among them
  externalPackages: string[];
  // The bytes of the built modules the scene code reaches, each gzipped on its own, summed
  gzipBytes: number;
  // The built modules the scene code reaches, counted from the modules that import a TresJS package
  moduleCount: number;
  // The gzipped bytes of the TresJS packages' built files the scene code imports, summed, which the swap removes
  tresGzipBytes: number;
  // The modules that import a TresJS package directly, the roots the reach starts from
  tresModuleCount: number;
}

const DIST_DIRECTORY = join(GENSHIN_WORLD_DIRECTORY, "dist");
// A static import, a re-export, or a dynamic one, with its specifier either relative or bare
const IMPORT_SPECIFIER_REGEX = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)"(?<specifier>[^"]+)"/gu;
const TRES_PACKAGE_PREFIX = "@tresjs/";

const readSpecifiers = (source: string): string[] =>
  Array.from(source.matchAll(IMPORT_SPECIFIER_REGEX), ({ groups }) => groups?.specifier ?? "");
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
  const sources = new Map<string, string>(
    await Promise.all(modulePaths.map(async (path) => [path, await readFile(path, "utf8")] as const)),
  );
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
  const tresFiles = (
    await Promise.all(
      Array.from(tresPackageDirectories, async (directory) =>
        (await readdir(join(directory, "dist"), { recursive: true }))
          .filter((file) => file.endsWith(".js"))
          .map((file) => join(directory, "dist", file)),
      ),
    )
  ).flat();
  const tresGzipLengths = await Promise.all(tresFiles.map(async (path) => gzipSync(await readFile(path)).length));
  const tresGzipBytes = tresGzipLengths.reduce((sum, length) => sum + length, 0);
  return {
    externalPackages: [...externalPackages].toSorted(),
    gzipBytes,
    moduleCount: reached.size,
    tresGzipBytes,
    tresModuleCount: roots.length,
  };
};
