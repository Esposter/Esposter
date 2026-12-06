import { parsePredefinedGroup } from "#src/services/oxlint/sorting/computeClassMemberGroup/parsePredefinedGroup";
import { CLASS_MEMBER_GROUPS, SELECTORS, UNKNOWN_CLASS_MEMBER_GROUP } from "#src/services/oxlint/sorting/constants";

// The predefined groups in the order a member is matched against them: the most specific selector first.
// Then the group naming the most modifiers, since the default groups never tie on both.
const PREDEFINED_GROUPS = CLASS_MEMBER_GROUPS.flat()
  .flatMap((name) => {
    const predefinedGroup = parsePredefinedGroup(name);
    return predefinedGroup ? [predefinedGroup] : [];
  })
  .toSorted(
    (firstGroup, secondGroup) =>
      SELECTORS.indexOf(firstGroup.selector) - SELECTORS.indexOf(secondGroup.selector) ||
      secondGroup.modifiers.length - firstGroup.modifiers.length,
  );
// A member's group is the first predefined group whose selector it carries and whose modifiers it all has
export const computeClassMemberGroup = (selectors: string[], modifiers: string[]): string =>
  PREDEFINED_GROUPS.find(
    (predefinedGroup) =>
      selectors.includes(predefinedGroup.selector) &&
      predefinedGroup.modifiers.every((modifier) => modifiers.includes(modifier)),
  )?.name ?? UNKNOWN_CLASS_MEMBER_GROUP;
