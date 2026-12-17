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

// A step whose path is not read stands for itself, so it matches nothing rather than every other unread one
const readCachePaths = (action: string): string[] =>
  readWorkflowFiles()
    .flatMap(({ content }) => getListItems(content))
    .filter((item) => item.includes(`actions/cache/${action}@`))
    .map((item) => /^\s*path: (?<path>.+)$/mu.exec(item)?.groups?.path ?? item);

describe("ciCaches", () => {
  // A cache is saved from the default branch, `ai/queue`, alone, which every other branch can restore from.
  // Each save has to carry this condition, which `openspec/specs/architecture/ci-caches/design.md` states
  const SAVING_BRANCH_CONDITION = "github.ref_name == 'ai/queue'";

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

  test("a cache save outside the default branch fails the test", () => {
    expect.hasAssertions();

    const offenders = readWorkflowFiles().flatMap(({ content, path }) =>
      getListItems(content)
        .filter((item) => item.includes("actions/cache/save") && !item.includes(SAVING_BRANCH_CONDITION))
        .map(() => path),
    );

    expect(offenders).toStrictEqual([]);
  });

  // The Actions cache matches an entry on its path as well as its key, so a restore of a path no step saves misses
  // Every time, and a miss fails nothing
  test("a restored path no step saves fails the test", () => {
    expect.hasAssertions();

    const savedPaths = new Set(readCachePaths("save"));

    expect(readCachePaths("restore").filter((path) => !savedPaths.has(path))).toStrictEqual([]);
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

    expect(action).toContain(
      `VP_REMOTE_CACHE: \${{ inputs.save == 'true' && github.event_name == 'push' && github.ref == format('refs/heads/{0}', github.event.repository.default_branch) && 'read-write' || 'read' }}`,
    );
  });
});
