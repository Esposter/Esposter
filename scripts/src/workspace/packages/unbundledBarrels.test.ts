import { NODE_MODULES_DIRECTORY } from "#src/services/dependencies/score/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readWorkspacePackageDirectories } from "#src/services/shared/readWorkspacePackageDirectories";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readTsdownPackagePaths } from "#src/workspace/packages/readTsdownPackagePaths.test";
import { DISTRIBUTION_DIRECTORY } from "@esposter/configuration/constants";
import { SITE_NAME } from "@esposter/shared";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve, win32 } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import { assert, describe, expect, onTestFinished, test } from "vitest";

// A package that builds has its `dist` once the build has run, which CI's coverage job waits for.
// A missing one is a build that did not run, and it fails here rather than passing over the package
const readDistDirectory = (packagePath: string) => {
  const distDirectory = resolve(REPOSITORY_ROOT, packagePath, DISTRIBUTION_DIRECTORY);
  assert(existsSync(distDirectory), `${packagePath} has no dist, so the build has not run`);

  return distDirectory;
};
// Matches a built path that holds one of the workspace's folders, as `packages/shared/` does in
// `…/Esposter/packages/shared/`. A file names the source root it was built from by its own path, so one under a
// Workspace folder is that root leaked into the output, whatever folder the checkout sits in. A vendored folder named
// `vendor` or `pnpm` names no workspace folder, so it is not matched
const hasWorkspacePackageFolder = (path: string, workspaceDirectories: readonly string[]) => {
  const normalizedPath = `/${path.replaceAll("\\", "/")}/`;
  return workspaceDirectories.some((directory) => normalizedPath.includes(`/${directory}/`));
};

/** A package builds one file per module, so a consumer's bundler drops every module an import does not reach. The
 * schema package is the one that matters: its barrel holds drizzle tables and the schemas derived from them, and the
 * client imports its enums. A package built into one file keeps all of that for a single enum, so this bundles the
 * import the way the app's client does and reads what survives. The other tests hold the shape of the output itself:
 * it is moved between machines and loaded by Node, which neither a stylesheet import nor a hidden folder survives. */
describe("unbundledBarrels", () => {
  // Matches a module's import of a stylesheet, bare or with bindings, which a bundler resolves and Node cannot load
  const STYLESHEET_IMPORT_REGEX = /^import\s+(?:[^;]*?\sfrom\s+)?["'][^"']+\.css["']/mu;
  // Matches a pnpm store folder name that carries a peer suffix after its version, such as `vize@0.715.0_vue@3.5.45_…`
  const PEER_SUFFIX_FOLDER_REGEX = /^@?[^@]+@[^_]+_/u;
  // The folders a machine names in a path: a pnpm store on macOS sits under `Library`, and a copy kept from one under
  // `node_modules` is what `vendor` replaces
  const MACHINE_FOLDER_NAMES = new Set(["Library", NODE_MODULES_DIRECTORY]);
  // The workspace's own folders that hold a package, `packages/shared` among them. A member at the root, such as
  // `scripts`, is left out: a bare name matches the `scripts` folder a vendored package carries, and clean output would
  // Flag it
  const WORKSPACE_DIRECTORIES = readWorkspacePackageDirectories(REPOSITORY_ROOT).filter((directory) =>
    directory.includes("/"),
  );
  // Matches the path of a pnpm store, which only the machine that built a file has
  const STORE_PATH_REGEX = /pnpm\/store\/|links\/@\//u;
  const PACKAGE_PATHS = readTsdownPackagePaths();
  const isMachinePath = (path: string) =>
    path.split(/[\\/]/u).some((segment) => MACHINE_FOLDER_NAMES.has(segment)) ||
    hasWorkspacePackageFolder(path, WORKSPACE_DIRECTORIES);

  const BUNDLE_TIMEOUT_MS = Temporal.Duration.from({ seconds: 60 }).total("milliseconds");
  const DB_SCHEMA_ENTRY = pathToFileURL(resolve(REPOSITORY_ROOT, "packages/db-schema/dist/index.js")).href;

  test(
    "an import of one enum loads no drizzle",
    async () => {
      expect.hasAssertions();

      const directory = mkdtempSync(join(tmpdir(), "unbundled-barrels-"));
      onTestFinished(() => {
        rmSync(directory, { force: true, recursive: true });
      });
      const entry = join(directory, "entry.js");
      writeFileSync(
        entry,
        `import { MessageType } from ${JSON.stringify(DB_SCHEMA_ENTRY)};\nconsole.log(MessageType);\n`,
      );
      const output = await build({
        build: { minify: false, rolldownOptions: { input: entry }, write: false },
        configFile: false,
        logLevel: "silent",
        root: directory,
      });
      const results = Array.isArray(output) ? output : [output];
      const code = results
        .flatMap((result) => ("output" in result ? result.output : []))
        .map((chunk) => ("code" in chunk ? chunk.code : ""))
        .join("\n");

      expect(code).toContain("MessageType");
      expect(code).not.toContain("pgTable");
    },
    BUNDLE_TIMEOUT_MS,
  );

  // CI uploads each package's `dist` as an artifact that skips a hidden folder by default, so a vendored file under
  // Pnpm's `.pnpm` was missing from the app build and its import of the file failed to resolve
  test("a build writes no folder a tool skips as hidden", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const hiddenPaths = PACKAGE_PATHS.flatMap((packagePath) => {
      const distDirectory = readDistDirectory(packagePath);
      return readdirSync(distDirectory, { recursive: true, withFileTypes: true })
        .filter(({ name }) => name.startsWith("."))
        .map(({ name, parentPath }) => `${packagePath}: ${resolve(parentPath, name).slice(distDirectory.length + 1)}`);
    });

    expect(hiddenPaths).toStrictEqual([]);
  });

  // Pnpm keeps a package's folder name whole on Linux and shortens it to a hash on Windows, and a declaration imports
  // The vendored file by that name, so the size record differed between CI's build and a checkout on Windows
  test("a vendored package's folder is named by its version alone", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const suffixedPaths = PACKAGE_PATHS.flatMap((packagePath) => {
      const vendorDirectory = resolve(readDistDirectory(packagePath), "vendor", "pnpm");
      if (!existsSync(vendorDirectory)) return [];
      return readdirSync(vendorDirectory)
        .filter((name) => PEER_SUFFIX_FOLDER_REGEX.test(name))
        .map((name) => `${packagePath}: ${name}`);
    });

    expect(suffixedPaths).toStrictEqual([]);
  });

  // The scripts and benchmarks read a Vue package's data through its `dist` under plain Node, which fails on a `.css`
  // File as if it were JavaScript, so a package's stylesheets are merged into its one `style.css` and no module imports
  // One
  test("no built module imports a stylesheet", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const stylesheetImporters = PACKAGE_PATHS.flatMap((packagePath) => {
      const distDirectory = readDistDirectory(packagePath);
      return readdirSync(distDirectory, { recursive: true, withFileTypes: true })
        .filter(({ name }) => name.endsWith(".js"))
        .map(({ name, parentPath }) => resolve(parentPath, name))
        .filter((file) => STYLESHEET_IMPORT_REGEX.test(readFileSync(file, "utf8")))
        .map((file) => `${packagePath}: ${file.slice(distDirectory.length + 1)}`);
    });

    expect(stylesheetImporters).toStrictEqual([]);
  });

  // A dependency a build copies out of a pnpm store lands under `vendor`, named by its package. Copied under the folder
  // It Was read from, the copy named the machine that built it: the global store sits in `~/Library`, outside the
  // Repository, So the copy went to `dist/Library` and a declaration imported it by a path no other machine has. Both
  // The folder and a Module's specifier of a store path are that defect, so either one fails here
  test("a build names no folder of the machine that built it", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const distTrees = PACKAGE_PATHS.map((packagePath) => {
      const distDirectory = readDistDirectory(packagePath);
      return {
        distDirectory,
        entries: readdirSync(distDirectory, { recursive: true, withFileTypes: true }),
        packagePath,
      };
    });
    const machineFolders = distTrees.flatMap(({ distDirectory, entries, packagePath }) =>
      entries
        .map(({ name, parentPath }) => relative(distDirectory, resolve(parentPath, name)))
        .filter((path) => isMachinePath(path))
        .map((path) => `${packagePath}: ${path}`),
    );
    const storePaths = distTrees.flatMap(({ distDirectory, entries, packagePath }) =>
      entries
        .filter((entry) => entry.isFile() && /\.(?:c|m)?[jt]s$/u.test(entry.name))
        .map(({ name, parentPath }) => resolve(parentPath, name))
        .filter((file) => STORE_PATH_REGEX.test(readFileSync(file, "utf8")))
        .map((file) => `${packagePath}: ${relative(distDirectory, file)}`),
    );

    expect([...machineFolders, ...storePaths]).toStrictEqual([]);
  });

  // The signal reads the path alone, so it is held here on fixture paths, which need no build: a checkout under a home
  // Folder and CI's checkout under the runner's work folder both leak, while a clean entry and a vendored folder do not
  test.each([
    [
      "a checkout under a home folder leaks its source root",
      win32.join("Users", "a", SITE_NAME, "packages", "shared", "src", "index.js"),
      true,
    ],
    [
      "CI's checkout under the runner's work folder leaks its source root",
      `home/runner/work/${SITE_NAME}/${SITE_NAME}/packages/shared/src/index.js`,
      true,
    ],
    ["a clean build's entry names no workspace folder", "index.js", false],
    ["a vendored folder named vendor or pnpm names no workspace folder", "vendor/pnpm/x.js", false],
  ])("%s", (_description, path, isLeaked) => {
    expect.hasAssertions();

    expect(hasWorkspacePackageFolder(path, WORKSPACE_DIRECTORIES)).toBe(isLeaked);
  });
});
