import type { OxlintDirective } from "#src/models/oxlint/sorting/OxlintDirective";

import { OxlintDirectives } from "#src/models/oxlint/sorting/OxlintDirective";

const JUSTIFICATION_REGEX = /\s-{2,}\s/u;
// The directive a comment's text carries and the rules it names, ignoring the justification after ` -- `
export const parseOxlintDirective = (
  comment: string,
): { directive: OxlintDirective; rules: "all" | string[] } | undefined => {
  if (!comment.includes("oxlint-")) return undefined;
  const justification = JUSTIFICATION_REGEX.exec(comment);
  const directivePart = (justification ? comment.slice(0, justification.index) : comment).trim();
  const directive = OxlintDirectives.find(
    (candidate) => directivePart === candidate || directivePart.startsWith(`${candidate} `),
  );
  if (directive === undefined) return undefined;
  if (directivePart === directive) return { directive, rules: "all" };
  return {
    directive,
    rules: directivePart
      .slice(directive.length + 1)
      .split(",")
      .map((rule) => rule.trim())
      .filter((rule) => rule.length > 0),
  };
};
