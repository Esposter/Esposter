import { findOverWidthCommentLines } from "#src/services/oxlint/comments/findOverWidthCommentLines";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { runGit } from "#src/services/shared/runGit";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { describe, expect, test } from "vitest";

// The template half of `comments/no-over-width-comment`, which reads no template (the `formatting` skill): an HTML
// Comment is measured here against the width the formatter sets. As the rule measures a block comment, every line the
// Comment covers counts, and a line with code beside the comment does not
const findTemplateOverWidthLines = (text: string): number[] =>
  [...text.matchAll(/<!--[\s\S]*?-->/gu)].flatMap((comment) => {
    const start = comment.index;
    return findOverWidthCommentLines(
      text,
      start,
      start + comment[0].length,
      text.slice(0, start).split("\n").length,
    ).map(({ lineNumber }) => lineNumber);
  });

describe("templateCommentWidths", () => {
  test("every template comment line fits the print width", () => {
    expect.hasAssertions();

    expect(
      getNonEmptyLines(runGit(["grep", "-l", "-F", "<!--", "--", "*.vue"])).flatMap((file) =>
        findTemplateOverWidthLines(readRepositoryFile(file)).map((line) => `${file}:${line}`),
      ),
    ).toStrictEqual([]);
  });
});
