import type { SortingClassMember } from "#src/models/oxlint/sorting/SortingClassMember";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { ClassMemberSelector } from "#src/models/oxlint/sorting/ClassMemberSelector";
import { computeKeyedSelectors } from "#src/services/oxlint/sorting/rules/sortClasses/computeKeyedSelectors";
import { computeMemberName } from "#src/services/oxlint/sorting/rules/sortClasses/computeMemberName";
import { computeModifiers } from "#src/services/oxlint/sorting/rules/sortClasses/computeModifiers";
import { toSortingClassMember } from "#src/services/oxlint/sorting/rules/sortClasses/toSortingClassMember";

export const buildMember = (sourceCode: SourceCode, element: ESTree.ClassElement): SortingClassMember => {
  if (element.type === "StaticBlock")
    return toSortingClassMember({
      dependencyNames: [],
      element,
      evaluated: [element],
      isStatic: true,
      modifiers: [],
      name: "static",
      selectors: [ClassMemberSelector.StaticBlock],
    });
  if (element.type === "TSIndexSignature")
    return toSortingClassMember({
      dependencyNames: [],
      element,
      isStatic: false,
      modifiers: [],
      name: sourceCode.text.slice(element.range[0], element.typeAnnotation.range[0]),
      selectors: [ClassMemberSelector.IndexSignature],
    });
  const { hasPrivateHash, name } = computeMemberName(sourceCode, element.key);
  const isStatic = element.static;
  // A property and an accessor are the members other members read, a method is not
  const isReadable = [
    "AccessorProperty",
    "PropertyDefinition",
    "TSAbstractAccessorProperty",
    "TSAbstractPropertyDefinition",
  ].includes(element.type);
  return toSortingClassMember({
    dependencyNames: isReadable ? [`${isStatic ? "static " : ""}${name}`] : [],
    element,
    // A computed key runs when the class is defined, and a field's value runs as the field is initialised
    evaluated: [
      "computed" in element && element.computed ? element.key : undefined,
      (element.type === "PropertyDefinition" || element.type === "AccessorProperty") && element.value
        ? element.value
        : undefined,
    ],
    isStatic,
    modifiers: computeModifiers(isStatic, element.accessibility, hasPrivateHash),
    name,
    selectors: computeKeyedSelectors(element),
  });
};
