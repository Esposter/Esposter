import type { SortingClassMember } from "#src/models/oxlint/sorting/SortingClassMember";
import type { ESTree } from "@oxlint/plugins";

import { buildSortingNode } from "#src/services/oxlint/sorting/buildSortingNode";
import { CLASS_MEMBER_GROUPS } from "#src/services/oxlint/sorting/classMemberGroups";
import { computeClassMemberGroup } from "#src/services/oxlint/sorting/computeClassMemberGroup";

export const toSortingClassMember = ({
  dependencyNames,
  element,
  evaluated = [],
  isStatic,
  modifiers,
  name,
  selectors,
}: {
  dependencyNames: string[];
  element: ESTree.ClassElement;
  evaluated?: (ESTree.Node | undefined)[];
  isStatic: boolean;
  modifiers: string[];
  name: string;
  selectors: string[];
}): SortingClassMember => {
  const group = computeClassMemberGroup(selectors, modifiers);
  return {
    ...buildSortingNode(name, element, { dependencyNames, evaluated }),
    group,
    groupIndex: CLASS_MEMBER_GROUPS.findIndex((entry) => [entry].flat().includes(group)),
    isStatic,
  };
};
