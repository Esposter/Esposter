import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, test } from "vitest";

interface PackageManifest {
  dependencies?: Record<string, string>;
  exports?: Record<string, { source?: string } | string>;
  peerDependencies?: Record<string, string>;
}

type Resolution = { file: string } | { manifest?: PackageManifest; packageName: string } | { unresolved: true };

// A Node script that reads genshin-world's `definitions` loads every module the entry reaches, so none of them may load
// Three.js. The walk follows each runtime import, leaves a statement-level `import type` out (verbatim syntax keeps an
// Inline `type` specifier, so it is walked), and reads a workspace package through its `source` arm. Any other package
// Is read no further than its manifest, which names three when it loads it. A specifier the walk cannot resolve fails
// Too, since a module it cannot see could load three.
const readManifest = (packageDirectory: string): PackageManifest =>
  parseMachineJson<PackageManifest>(readFileSync(join(packageDirectory, "package.json"), "utf8"));

const findFile = (path: string): string | undefined =>
  [path, `${path}.ts`, `${path}.vue`, join(path, "index.ts")].find(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
  );

const findInstalledPackage = (packageName: string, fromFile: string): string | undefined => {
  for (let directory = dirname(fromFile); ; directory = dirname(directory)) {
    const candidate = join(directory, "node_modules", packageName);
    if (existsSync(join(candidate, "package.json"))) return candidate;
    if (dirname(directory) === directory) return undefined;
  }
};

const findPackageDirectory = (file: string): string => {
  let directory = dirname(file);
  while (!existsSync(join(directory, "package.json"))) directory = dirname(directory);
  return directory;
};

const toResolution = (file: string | undefined): Resolution => (file === undefined ? { unresolved: true } : { file });

const resolveSpecifier = (
  specifier: string,
  fromFile: string,
  readPackageManifest: (packageDirectory: string) => PackageManifest,
): Resolution => {
  if (specifier.startsWith(".")) return toResolution(findFile(resolve(dirname(fromFile), specifier)));
  if (specifier.startsWith("#src/"))
    return toResolution(findFile(join(findPackageDirectory(fromFile), "src", specifier.slice("#src/".length))));
  if (specifier.startsWith("node:")) return { packageName: specifier };

  const segments = specifier.split("/");
  const packageName = specifier.startsWith("@") ? segments.slice(0, 2).join("/") : (segments[0] ?? "");
  const packageDirectory = findInstalledPackage(packageName, fromFile);
  if (packageDirectory === undefined) return { unresolved: true };

  const manifest = readPackageManifest(packageDirectory);
  const subpathArm = manifest.exports?.[`.${specifier.slice(packageName.length)}`];
  const source = typeof subpathArm === "object" ? subpathArm.source : undefined;
  if (source === undefined) return { manifest, packageName };

  return toResolution(findFile(resolve(packageDirectory, source)));
};

const checkIsThreeLoad = ({ manifest, packageName }: { manifest?: PackageManifest; packageName: string }): boolean =>
  packageName === "three" ||
  [manifest?.dependencies, manifest?.peerDependencies].some((dependencies) => dependencies?.three !== undefined);

const readRuntimeSpecifiers = (text: string): string[] => {
  const STATIC_REGEX = /^\s*(?:import|export)\s+(?<type>type\s+)?[^;'"`]*?from\s*["'](?<specifier>[^"']+)["']/gmu;
  const SIDE_EFFECT_IMPORT_REGEX = /^\s*import\s*["'](?<specifier>[^"']+)["']/gmu;
  const DYNAMIC_IMPORT_REGEX = /\bimport\(\s*["'](?<specifier>[^"']+)["']\s*\)/gu;
  const code = text.replaceAll(/\/\*[\s\S]*?\*\//gu, "").replaceAll(/^\s*\/\/.*$/gmu, "");
  const staticImports = [...code.matchAll(STATIC_REGEX)]
    .filter(({ groups }) => groups?.type === undefined)
    .map(({ groups }) => groups?.specifier ?? "");
  const sideEffectImports = Array.from(
    code.matchAll(SIDE_EFFECT_IMPORT_REGEX),
    ({ groups }) => groups?.specifier ?? "",
  );
  const dynamicImports = Array.from(code.matchAll(DYNAMIC_IMPORT_REGEX), ({ groups }) => groups?.specifier ?? "");
  return [...staticImports, ...sideEffectImports, ...dynamicImports];
};

const walkRuntimeGraph = (entry: string) => {
  const manifests = new Map<string, PackageManifest>();
  const readPackageManifest = (packageDirectory: string): PackageManifest => {
    const cached = manifests.get(packageDirectory);
    if (cached !== undefined) return cached;

    const manifest = readManifest(packageDirectory);
    manifests.set(packageDirectory, manifest);
    return manifest;
  };
  const visited = new Set<string>([entry]);
  const pending = [entry];
  const threeImporters = new Set<string>();
  const unresolved = new Set<string>();
  for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
    const label = relative(REPOSITORY_ROOT, file).replaceAll("\\", "/");
    for (const specifier of readRuntimeSpecifiers(readFileSync(file, "utf8"))) {
      const resolution = resolveSpecifier(specifier, file, readPackageManifest);
      if ("unresolved" in resolution) unresolved.add(`${label} imports ${specifier}`);
      else if ("packageName" in resolution) {
        if (checkIsThreeLoad(resolution)) threeImporters.add(`${label} imports ${specifier}`);
      } else if (!visited.has(resolution.file)) {
        visited.add(resolution.file);
        pending.push(resolution.file);
      }
    }
  }
  return { threeImporters: [...threeImporters], unresolved: [...unresolved] };
};

describe("definitions", () => {
  test(
    "reaches no module that loads three.js at runtime",
    () => {
      expect.hasAssertions();

      const entry = join(REPOSITORY_ROOT, "packages", "genshin-world", "src", "definitions.ts");

      expect(walkRuntimeGraph(entry)).toStrictEqual({ threeImporters: [], unresolved: [] });
    },
    TREE_READ_TIMEOUT_MS,
  );
});
