import type { UnoGenerator } from "unocss";

import { camelize } from "vue";

// Attributify matches an attribute as `[name=""]` when it is valueless and `[name~="value"]` when it has one, so the
// Name runs up to whichever of the two closes it; a variant's own brackets, as in `data-[state=open]:op`, hold neither
const ATTRIBUTE_SELECTOR_REGEX = /^\[(?<name>.+?)(?:=""|~=")/u;

// Every attribute name among the templates' tokens that the app's own UnoCSS config generates CSS for, which is the
// Test the build applies, so a misspelled utility generates nothing and is never declared. Each is given in its kebab
// And its camelCase spelling, since a component's prop check reads the camelCase one
// Every attribute name among the templates' tokens that the app's own UnoCSS config generates CSS for, which is the
// Test the build applies, so a misspelled utility generates nothing and is never declared. Each is given in its kebab
// And its camelCase spelling, since a component's prop check reads the camelCase one
export const getAttributifyNames = async (generator: UnoGenerator, tokens: Set<string>) => {
  const { matched } = await generator.generate(tokens, { preflights: false });
  const names = new Set<string>();
  for (const token of matched) {
    const name = ATTRIBUTE_SELECTOR_REGEX.exec(token)?.groups?.name;
    if (name) names.add(name).add(camelize(name));
  }
  return [...names].toSorted();
};
