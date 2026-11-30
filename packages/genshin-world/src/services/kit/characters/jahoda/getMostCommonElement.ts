import type { Element } from "#src/models/shared/Element";

import { ASCENSION_1_ELEMENT_PRIORITY } from "#src/services/kit/characters/jahoda/constants";

// The team's most common element of the four, leaving out the one given, the first of them in gcsim's order on a tie
export const getMostCommonElement = (
  deployedElements: readonly (Element | undefined)[],
  leftOutElement?: Element,
): Element | undefined => {
  let mostCommonElement: Element | undefined;
  let mostCommonCount = 0;
  for (const element of ASCENSION_1_ELEMENT_PRIORITY) {
    if (element === leftOutElement) continue;
    const count = deployedElements.filter((deployedElement) => deployedElement === element).length;
    if (count > mostCommonCount) {
      mostCommonCount = count;
      mostCommonElement = element;
    }
  }
  return mostCommonElement;
};
