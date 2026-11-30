import { SHINGLE_SIZE } from "#src/services/sweeps/duplicateProse/constants";
import { getRestatedPointerFindings } from "#src/services/sweeps/duplicateProse/getRestatedPointerFindings";
import { SETTLED_HEADING } from "#src/services/sweeps/skillDocs/constants";
import { describe, expect, test } from "vitest";

describe(getRestatedPointerFindings, () => {
  // One word per position, so a run is exactly a shingle long and its text is its words in order
  const ARGUMENT = Array.from({ length: SHINGLE_SIZE + 1 }, (_value, index) => `a${index}`).join(" ");
  const SKILL_PATH = ".agents/skills/example/SKILL.md";
  const OWNER_PATH = "openspec/specs/infra/review/design.md";
  const OWNER_PAGE = { path: OWNER_PATH, text: `# Review\n\nRejected: excluding files. ${ARGUMENT}.\n` };
  // No tracked path is in these fixtures, so the run is judged as prose, with no repository read
  const NO_REPOSITORY_PATHS = new Set<string>();

  test("reports a settled line restating a page it does not point at", () => {
    expect.hasAssertions();

    expect(
      getRestatedPointerFindings(
        [{ path: SKILL_PATH, text: `${SETTLED_HEADING}\n\n- **Excluding files.** ${ARGUMENT}.\n` }, OWNER_PAGE],
        NO_REPOSITORY_PATHS,
      ).map(({ otherPath, path }) => `${path} → ${otherPath}`),
    ).toStrictEqual([`${SKILL_PATH} → ${OWNER_PATH}`]);
  });

  test("allows a settled line sharing a run with the page it points at", () => {
    expect.hasAssertions();

    expect(
      getRestatedPointerFindings(
        [
          { path: SKILL_PATH, text: `${SETTLED_HEADING}\n\n- **Excluding files.** ${ARGUMENT} (\`${OWNER_PATH}\`).\n` },
          OWNER_PAGE,
        ],
        NO_REPOSITORY_PATHS,
      ),
    ).toStrictEqual([]);
  });

  test("ignores a run two pages share outside a pointer line", () => {
    expect.hasAssertions();

    expect(
      getRestatedPointerFindings(
        [
          { path: SKILL_PATH, text: `# Example\n\n${ARGUMENT}.\n` },
          { path: OWNER_PATH, text: `# Review\n\n${ARGUMENT}.\n` },
        ],
        NO_REPOSITORY_PATHS,
      ),
    ).toStrictEqual([]);
  });
});
