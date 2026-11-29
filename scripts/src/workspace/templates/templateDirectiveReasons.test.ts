import { DIRECTIVE_REASON_REGEX } from "#src/services/oxlint/comments/constants";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { runGit } from "#src/services/shared/runGit";
import { describe, expect, test } from "vitest";

// The template half of oxlint's `comments/require-directive-reason`, which reads no template (the `formatting` skill),
// So a disable comment in a template is checked here against the reason pattern oxlint's half reads. An HTML comment
// Opening with the directive is one, wherever it sits; prose naming a directive is not
describe("templateDirectiveReasons", () => {
  const DIRECTIVE_COMMENT_REGEX = /<!--\s*oxlint-disable(?:-next-line|-line)?(?:\s(?<body>.*?))?-->/u;

  test("every template disable comment states its reason", () => {
    expect.hasAssertions();

    expect(
      getNonEmptyLines(runGit(["grep", "-n", "-E", String.raw`<!--\s*oxlint-disable`, "--", "*.vue"])).filter(
        (grepLine) => {
          const match = DIRECTIVE_COMMENT_REGEX.exec(grepLine);
          return match !== null && !DIRECTIVE_REASON_REGEX.test(` ${match.groups?.body ?? ""} `);
        },
      ),
    ).toStrictEqual([]);
  });
});
