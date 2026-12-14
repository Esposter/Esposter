import type { CitingPage } from "#src/models/shared/CitingPage";

import { getBacktickedTokens } from "#src/services/citations/getBacktickedTokens";
import { readCitingPages } from "#src/services/citations/readCitingPages";
import { readSourceComments } from "#src/services/citations/readSourceComments";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { SKILLS_DIRECTORY } from "#src/services/sweeps/constants";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { getSkillName } from "#src/services/sweeps/skillDocs/getSkillName";
import { readSourceEntries } from "#src/services/sweeps/staleNames/readSourceEntries";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { checkHasGlobMatch } from "#src/workspace/source/checkHasGlobMatch.test";
import { AGENT_WORKTREES_DIRECTORY, APP_RELATIVE_PREFIXES } from "@esposter/configuration/constants";
import { takeOne } from "@esposter/shared";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const normalizeHeading = (text: string) =>
  text
    .replaceAll(/[*_`]/gu, "")
    .replaceAll(/\s+/gu, " ")
    .replace(/[.…:]+$/u, "")
    .trim()
    .toLowerCase();

/** A skill, a ledger, a spec or a README cites code by its repo-relative path in backticks and a skill by its name,
 * and nothing resolves either: `ai:citations:sync` rewrites the citations a rename reports, but a directory whose
 * children moved to different roots is never a rename, and a row copied from an older tree is not one either. A path
 * that resolves nowhere reads exactly like one that does, so every backticked path in the trees the sync rewrites —
 * a design's Key files table among them — resolves or fails here. The worktrees directory is exempt because it is
 * machine-local and gitignored. */
describe("citations", () => {
  // A path token we can resolve, i.e. no glob placeholder, line number or prose — brackets are Nuxt route segments.
  const REPOSITORY_PATH_REGEX = /^[\w./[\]*-]+$/u;
  const SKILL_CITATION_REGEX = /`(?<name>[\w-]+)` skill\b/gu;
  const BARE_SKILL_CITATION_REGEX = /\((?:`[\w-]+`(?:, | and )?)+\)/gu;
  // A skill cited by one of its headings or bold rules — ``the `x` skill ("Heading")``, ``(`x` skill, "Heading")`` or
  // ``(`x`, "Heading")`` where `x` is a skill — which a split or a reword leaves pointing at nothing with no path for
  // The checks above to miss
  const SKILL_HEADING_CITATION_REGEX =
    /`(?<name>[\w-]+)`(?: skill(?:'s)?)?(?:,? \(|, )(?:`[^`]+`, )?"(?<heading>[^"]+)"/gu;
  const SKILL_INDEX_HEADING_CITATION_REGEX = /`SKILL\.md`(?:'s|,)? (?:under |\()?"(?<heading>[^"]+)"/gu;
  const HEADING_REGEX = /^#+ (?<text>.+)$|\*\*(?<bold>.+?)\*\*/gmu;
  const appDirectory = join(REPOSITORY_ROOT, "apps", "web");
  const skillsDirectory = join(REPOSITORY_ROOT, SKILLS_DIRECTORY);
  const SKILL_INDEX_PATH_SUFFIX = "/SKILL.md";
  // A token is a path when its first segment names something git tracks at the repo root or it carries an
  // App-relative prefix — which keeps the identifier tokens in the same prose (`useQuery`, `--no-cache`) and the
  // Install-time paths (`node_modules/.vite`) out of the check.
  const treePaths = readSweepFilePaths(".");
  const repositoryEntryNames = new Set(treePaths.map((path) => takeOne(path.split("/"), 0)));
  const checkIsRepositoryPath = (token: string) =>
    REPOSITORY_PATH_REGEX.test(token) &&
    !token.startsWith(AGENT_WORKTREES_DIRECTORY) &&
    (repositoryEntryNames.has(takeOne(token.split("/"), 0)) ||
      APP_RELATIVE_PREFIXES.some((prefix) => token.startsWith(prefix)));
  // A ledger unit may be a glob (`apps/infra/src/*`) or a module named without its extension so the row covers the
  // File and its test (`server/trpc/routers/resource`), so a lookup that misses falls through to a match
  const checkIsResolved = async (token: string): Promise<boolean> => {
    for (const cwd of [REPOSITORY_ROOT, appDirectory])
      if (existsSync(join(cwd, token)) || (await checkHasGlobMatch([token, `${token}.*`], cwd))) return true;
    return false;
  };
  // A token is resolved once for the suite: the pages and the source comments cite the same paths over and over, and
  // Every resolution is a stat or a glob on the disk
  const isResolvedMap = new Map<string, Promise<boolean>>();
  const checkIsResolvedOnce = (token: string): Promise<boolean> => {
    const isResolved = isResolvedMap.get(token) ?? checkIsResolved(token);
    isResolvedMap.set(token, isResolved);
    return isResolved;
  };
  const pages = readCitingPages();
  // A source comment cites a path the way a page does, and is judged the same way
  const checkCitesResolve = async (citingPages: CitingPage[]) => {
    const citations = citingPages.flatMap(({ path, text }) =>
      getBacktickedTokens(text)
        .filter((token) => checkIsRepositoryPath(token))
        .map((token) => ({ page: path, token })),
    );
    const resolutions = await Promise.all(
      citations.map(async ({ page, token }) => ({ isResolved: await checkIsResolvedOnce(token), page, token })),
    );

    return resolutions.filter(({ isResolved }) => !isResolved).map(({ page, token }) => `${page} → ${token}`);
  };

  test("every cited path exists", { timeout: TREE_READ_TIMEOUT_MS }, async () => {
    expect.hasAssertions();

    await expect(checkCitesResolve(pages)).resolves.toStrictEqual([]);
  });

  test("every path a source comment cites exists", { timeout: TREE_READ_TIMEOUT_MS }, async () => {
    expect.hasAssertions();

    await expect(checkCitesResolve(readSourceComments(readSourceEntries(treePaths)))).resolves.toStrictEqual([]);
  });

  test("every cited skill exists", () => {
    expect.hasAssertions();

    expect(
      pages
        .flatMap(({ path, text }) =>
          Array.from(text.matchAll(SKILL_CITATION_REGEX), (match) => ({ name: match.groups?.name ?? "", page: path })),
        )
        .filter(({ name }) => !existsSync(join(skillsDirectory, name)))
        .map(({ name, page }) => `${page} → ${name}`),
    ).toStrictEqual([]);
  });

  // A skill named bare in parentheses — (`x`) or (`x`, `y`) — reads as a citation and is none: the check above
  // Matches ``the `x` skill``, so a bare name survives the skill's rename or deletion with nothing failing
  test("every skill cited is cited as a skill", () => {
    expect.hasAssertions();

    const skillNames = new Set(readdirSync(skillsDirectory));

    expect(
      pages
        .flatMap(({ path, text }) =>
          Array.from(text.matchAll(BARE_SKILL_CITATION_REGEX), ([citation]) => ({ citation, page: path })),
        )
        .filter(({ citation }) => getBacktickedTokens(citation).every((token) => skillNames.has(token)))
        .map(({ citation, page }) => `${page} → ${citation}`),
    ).toStrictEqual([]);
  });

  test("every cited skill heading exists", () => {
    expect.hasAssertions();

    const skillHeadingsMap = new Map<string, string[]>();
    for (const { path, text } of pages) {
      const skillName = getSkillName(path);
      if (!skillName) continue;
      const headings = Array.from(text.matchAll(HEADING_REGEX), ({ groups }) =>
        normalizeHeading(groups?.text ?? groups?.bold ?? ""),
      );
      skillHeadingsMap.set(skillName, [...(skillHeadingsMap.get(skillName) ?? []), ...headings]);
    }

    expect(
      pages
        .flatMap(({ path, text }) =>
          Array.from(text.matchAll(SKILL_HEADING_CITATION_REGEX), ({ groups }) => ({
            heading: normalizeHeading(groups?.heading ?? ""),
            name: groups?.name ?? "",
            page: path,
          })),
        )
        .filter(
          ({ heading, name }) =>
            skillHeadingsMap.has(name) &&
            !(skillHeadingsMap.get(name) ?? []).some((target) => target.startsWith(heading)),
        )
        .map(({ heading, name, page }) => `${page} → ${name} ("${heading}")`),
    ).toStrictEqual([]);
  });

  // A reference page pointing back at its own index by a heading — `SKILL.md`'s "Heading" — outlives the heading
  // Whenever the rule it named moves onto a page, and nothing above reads that form since it names no skill
  test("every heading a page cites from its own SKILL.md exists", () => {
    expect.hasAssertions();

    const skillIndexHeadingsMap = new Map(
      pages
        .filter(({ path }) => path.endsWith(SKILL_INDEX_PATH_SUFFIX))
        .map(({ path, text }) => [
          getSkillName(path),
          Array.from(text.matchAll(HEADING_REGEX), ({ groups }) =>
            normalizeHeading(groups?.text ?? groups?.bold ?? ""),
          ),
        ]),
    );

    expect(
      pages
        .filter(({ path }) => getSkillName(path) && !path.endsWith(SKILL_INDEX_PATH_SUFFIX))
        .flatMap(({ path, text }) =>
          Array.from(text.matchAll(SKILL_INDEX_HEADING_CITATION_REGEX), ({ groups }) => ({
            heading: normalizeHeading(groups?.heading ?? ""),
            page: path,
          })),
        )
        .filter(
          ({ heading, page }) =>
            !(skillIndexHeadingsMap.get(getSkillName(page)) ?? []).some((target) => target.startsWith(heading)),
        )
        .map(({ heading, page }) => `${page} → SKILL.md ("${heading}")`),
    ).toStrictEqual([]);
  });
});
