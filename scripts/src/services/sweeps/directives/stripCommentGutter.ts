// Each line of a block comment may open with a `*` gutter that is not part of its text, so it is taken off
export const stripCommentGutter = (value: string): string =>
  value
    .split("\n")
    .map((line) => line.replace(/^\s*\*?/u, ""))
    .join("\n");
