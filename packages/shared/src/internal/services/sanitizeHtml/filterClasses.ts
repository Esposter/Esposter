import { checkMatchesClassPattern } from "#src/internal/services/sanitizeHtml/checkMatchesClassPattern";

// Only the classes a tag's patterns name survive, since a class reaches the app's own stylesheet and an arbitrary one
// Would let markup borrow its utilities. Nothing surviving means the attribute is dropped
export const filterClasses = (value: string, patterns: string[] | undefined): string | undefined => {
  if (!patterns) return undefined;

  const classNames = value
    .split(/\s+/u)
    .filter((className) => className && patterns.some((pattern) => checkMatchesClassPattern(className, pattern)));
  return classNames.length > 0 ? classNames.join(" ") : undefined;
};
