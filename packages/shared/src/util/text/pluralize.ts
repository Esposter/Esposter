// Native Intl API singletons are constructed once, since constructing one is expensive
const EN_US_PLURAL_RULES = new Intl.PluralRules("en-US");

// The plural is spelled out only where suffixing an `s` is wrong — the count rule stays in one place either way
export const pluralize = (word: string, count = 2, plural = `${word}s`): string =>
  EN_US_PLURAL_RULES.select(count) === "one" ? word : plural;
