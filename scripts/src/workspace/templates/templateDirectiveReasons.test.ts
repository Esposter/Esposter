import { checkStatesDirectiveKind } from "#src/services/oxlint/comments/checkStatesDirectiveKind";
import { DIRECTIVE_REASON_REGEX } from "#src/services/oxlint/comments/constants";
import { readGitGrepLines } from "#src/services/shared/readGitGrepLines";
import { describe, expect, test } from "vitest";

// The template half of oxlint's `comments/require-directive-reason`, which reads no template (the `formatting` skill),
// So a disable comment in a template is checked here against the reason pattern oxlint's half reads. An HTML comment
// Opening with the directive is one, wherever it sits; prose naming a directive is not
describe("templateDirectiveReasons", () => {
  const DIRECTIVE_COMMENT_REGEX = /<!--\s*oxlint-disable(?:-next-line|-line)?(?:\s(?<body>.*?))?-->/u;

  test("every template disable comment states its reason and its kind", () => {
    expect.hasAssertions();

    expect(
      readGitGrepLines(["-n", "-E", String.raw`<!--\s*oxlint-disable`, "--", "*.vue"]).filter((grepLine) => {
        const match = DIRECTIVE_COMMENT_REGEX.exec(grepLine);
        if (match === null) return false;
        const body = match.groups?.body ?? "";
        return !DIRECTIVE_REASON_REGEX.test(` ${body} `) || !checkStatesDirectiveKind(body);
      }),
    ).toStrictEqual([]);
  });

  test("a template directive with no kind", () => {
    expect.hasAssertions();

    const KINDED =
      "apps/web/app/components/Panel.vue:3:<!-- oxlint-disable-next-line vue/a -- runtime: the host reads it -->";
    const KINDLESS =
      "apps/web/app/components/Panel.vue:7:<!-- oxlint-disable-next-line vue/a -- there are only a few -->";

    expect(
      [KINDED, KINDLESS].filter((grepLine) => {
        const match = DIRECTIVE_COMMENT_REGEX.exec(grepLine);
        return match !== null && !checkStatesDirectiveKind(match.groups?.body ?? "");
      }),
    ).toStrictEqual([KINDLESS]);
  });
});
