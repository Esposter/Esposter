import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const readWorkflowFiles = (): { content: string; path: string }[] =>
  Array.from(readdirSync(join(REPOSITORY_ROOT, ".github"), { recursive: true }), String)
    .filter((path) => /\.ya?ml$/u.test(path))
    .map((path) => ({ content: readFileSync(join(REPOSITORY_ROOT, ".github", path), "utf8"), path }));

// Each list item is one step or one entry, so a save step's `if:` and its `uses:` are read together
const getListItems = (content: string): string[] => content.split(/^\s*- /mu);

const readCompositeAction = (name: string): string =>
  readFileSync(join(REPOSITORY_ROOT, ".github", "actions", name, "action.yaml"), "utf8");

describe("ciCaches", () => {
  // A cache is saved from the default branch and `ai/queue` alone, so every other branch restores what those two saved.
  // Restoring rather than writing its own copy is the point. Each save has to carry this condition, which
  // `openspec/specs/architecture/ci-caches/design.md` states
  const SAVING_BRANCH_CONDITION = "github.ref_name == 'main' || github.ref_name == 'ai/queue'";

  test("no workflow or action uses the combined cache action, which saves on every run", () => {
    expect.hasAssertions();

    const offenders = readWorkflowFiles()
      .filter(({ content }) => /uses: actions\/cache@/u.test(content))
      .map(({ path }) => path);

    expect(offenders).toStrictEqual([]);
  });

  // The pnpm store is never cached, so no setup step may turn on its own cache, which saves on every run.
  // Any value but `false` turns it on: `true`, `pnpm`, `'pnpm'`, and any of them with a trailing comment
  test("the pnpm store's own cache is off, since it saves on every run", () => {
    expect.hasAssertions();

    const offenders = readWorkflowFiles()
      .filter(({ content }) => /^\s*cache:(?!\s*false\b)/mu.test(content))
      .map(({ path }) => path);

    expect(offenders).toStrictEqual([]);
  });

  test("a cache save outside the saving branches fails the test", () => {
    expect.hasAssertions();

    const offenders = readWorkflowFiles().flatMap(({ content, path }) =>
      getListItems(content)
        .filter((item) => item.includes("actions/cache/save") && !item.includes(SAVING_BRANCH_CONDITION))
        .map(() => path),
    );

    expect(offenders).toStrictEqual([]);
  });

  // The task cache crosses runs through the remote cache, so a step that moves its directory through the Actions cache
  // Is the hand-written copy the remote cache replaced
  test("the task cache directory in the Actions cache fails the test", () => {
    expect.hasAssertions();

    const offenders = readWorkflowFiles()
      .filter(({ content }) =>
        getListItems(content).some((item) => /uses: actions\/cache/u.test(item) && item.includes("task-cache")),
      )
      .map(({ path }) => path);

    expect(offenders).toStrictEqual([]);
  });

  // Reads of the remote cache are public and its uploads are authorised for the default branch alone, so the action
  // Asks for `read-write` only on a push there, and only for a caller that saves
  test("a push to the default branch uploads on a miss", () => {
    expect.hasAssertions();

    const action = readCompositeAction("run-cached-task");

    expect(action).toMatch(
      /VP_REMOTE_CACHE: \$\{\{ inputs\.save == 'true' && github\.ref_name == github\.event\.repository\.default_branch && 'read-write' \|\| 'read' \}\}/u,
    );
  });

  test("a run on another branch reads without uploading", () => {
    expect.hasAssertions();

    const action = readCompositeAction("run-cached-task");

    expect(action).not.toMatch(/VP_REMOTE_CACHE: .*'read-write'(?! \|\| 'read')/u);
    expect(action).not.toContain("--remote-cache");
  });

  // A lock named here would keep a product declared later out of the key the lister feeds
  test("the game data mirror key reads its lock paths from the lister and names no lock file", () => {
    expect.hasAssertions();

    const action = readCompositeAction("game-data-mirror-key");

    expect(action).toContain("hosted-assets lock-paths");
    expect(action).not.toMatch(/Lock\.json/u);
  });
});
