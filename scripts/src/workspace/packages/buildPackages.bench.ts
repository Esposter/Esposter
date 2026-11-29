import { PNPM_ARGS, PNPM_FILE, REPOSITORY_ROOT } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { DISTRIBUTION_DIRECTORY } from "@esposter/configuration/constants";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { execFileSync } from "@esposter/shared-node/child-process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

// This bench rebuilds every package from cold, and the only way to do that is to delete the `dist` it is about
// To rebuild. On a CI runner that `dist` is the `package-builds` artifact every job downloaded, and one of the
// Files in it is the `@esposter/shared-node` reporter Vitest is writing these results through — so the run
// Would be deleting its own reporter to measure a build the workflow already measured by caching it. CI's
// Bench job exists to prove every `*.bench.ts` still executes; this one belongs where the committed
// `*.bench.md` is written, which is a developer's machine. Skipped here rather than excluded in the workflow
// So the reason travels with the file.
const IS_CI = Boolean(process.env.CI);
// Switched off locally too, and this is that switch. Three iterations over every package is three full
// `vp run build:packages` runs, ten minutes before any other member's bench starts. What it measures is
// `tsdown` and `rolldown`, so it moves when a dependency bumps rather than when this repo's code does.
// It is also the one bench that deletes state it does not own: each
// `dist` it removes to force a cold build is the same `dist` a concurrent member's `vitest.config.ts` resolves
// `@esposter/configuration` through, which is why the root `bench` script pins `--workspace-concurrency=1`.
// Flip to `true` when the build pipeline itself changes, then run `pnpm bench` in this package,
// `commit` the artifact, and flip it back.
const IS_ENABLED = false;
const isBenchable = IS_ENABLED && !IS_CI;
// The cwd is pinned to the repository root rather than inherited: this file's project root is `scripts/`, and a
// `--filter` of `./packages/*` is resolved against the cwd — so an inherited one looks for "scripts/packages/",
// Matches nothing, and pnpm exits 0 having done nothing. That reads as a workspace with nothing to build, which
// Is indistinguishable here from a workspace whose packages were all found, and the emptiness only surfaces one
// Layer up as `bench.compare() requires at least 2 benchmarks, received 0`.
const runPnpm = (args: string[]): string =>
  execFileSync(PNPM_FILE, [...PNPM_ARGS, ...args], { cwd: REPOSITORY_ROOT, encoding: "utf8" });
// `pnpm` orders a recursive run topologically, and `--workspace-concurrency=1` is what makes that order observable:
// Each package prints while it is the only one running. Asking pnpm rather than deriving the order from the
// Manifests keeps one definition of what depends on what — the same one the real build uses. The directory comes
// Back in the same pass because a package's name does not have to match the folder holding it.
//
// The pair comes back as JSON rather than on a separator, because a separator is a guess about what a Windows
// Path cannot contain. `JSON.stringify` escapes the backslashes on the way out and `JSON.parse` gives them back.
const readBuildOrder = (): { directory: string; packageName: string }[] =>
  runPnpm([
    "-r",
    "--workspace-concurrency=1",
    "--filter",
    "./packages/*",
    "exec",
    "node",
    "-e",
    "const { name, scripts } = require('./package.json'); if (scripts?.build) console.log(JSON.stringify([name, process.cwd()]))",
  ])
    .split("\n")
    .flatMap((line) => {
      const trimmedLine = line.trim();
      if (!trimmedLine.startsWith("[")) return [];

      const [packageName, directory] = parseMachineJson<[string, string]>(trimmedLine);
      return [{ directory, packageName }];
    });
// Read once at module scope — the order is the same for every task, and a walk per task would time it. Gated on
// CI ahead of the spawn, so a runner does not pay for a workspace walk whose every task is about to be skipped.
const packages = isBenchable ? readBuildOrder() : [];

// One task per package, declared in build order and so run in it — the serial shape a real `vp run build:packages`
// Has, which is the only one worth reading. A parallel build is noisier than the differences being measured,
// Because packages contend for the same cores.
//
// `vs base` compares each package against the first one built, so the package holding most of the serial build is
// The smallest multiplier in the group — the only one worth optimising, and what a regression looks like here.
test.skipIf(!isBenchable)("build - packages", async ({ bench }) => {
  await bench.compare(
    ...packages.map(({ directory, packageName }) =>
      bench(packageName, () => {
        // `tsdown` cleans `dist` before writing anyway, so this states the starting state rather than creating it —
        // A package that ever turned `clean` off would otherwise be measured incrementally without the report
        // Saying so. The removal is milliseconds against a build of seconds.
        rmSync(join(directory, DISTRIBUTION_DIRECTORY), { force: true, recursive: true });
        runPnpm(["--filter", packageName, "build"]);
      }),
    ),
    // A build is seconds, so the shared ten iterations would put this bench in the tens of minutes. Three is what
    // Buys an honest `±rme` — one sample renders `±0.00%`, which reads as certainty the measurement does not have
    // — and no warmup, because a warmup run here is just another full build.
    { ...BENCHMARK_RUN_OPTIONS, iterations: 3, warmupIterations: 0 },
  );
});
