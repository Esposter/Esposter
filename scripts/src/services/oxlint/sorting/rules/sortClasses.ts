import type { Rule } from "@oxlint/plugins";

import { populateClassMemberDependencies } from "#src/services/oxlint/sorting/populateClassMemberDependencies";
import { reportUnsortedByGroup } from "#src/services/oxlint/sorting/reportUnsortedByGroup";
import { buildMember } from "#src/services/oxlint/sorting/rules/sortClasses/buildMember";
import { defineRule } from "@oxlint/plugins";

// The members perfectionist's sort-classes reads. A class with fewer than two of them has nothing to sort
const KNOWN_ELEMENT_TYPES = new Set([
  "AccessorProperty",
  "MethodDefinition",
  "PropertyDefinition",
  "StaticBlock",
  "TSAbstractAccessorProperty",
  "TSAbstractMethodDefinition",
  "TSAbstractPropertyDefinition",
  "TSIndexSignature",
]);
// Sorts a class's members as perfectionist's sort-classes does with its defaults: by group, then by name, and each
// Member after the members it reads. A method neither reads nor is read, and a member whose computed key or field
// Initialiser runs code keeps its place, since those run in the order the source gives them
const sortClasses: Rule = defineRule({
  create(context) {
    return {
      ClassBody(node) {
        const elements = node.body.filter((element) => KNOWN_ELEMENT_TYPES.has(element.type));
        if (elements.length < 2) return;
        const members = elements.map((element) => buildMember(context.sourceCode, element));
        reportUnsortedByGroup(context, populateClassMemberDependencies(node, members));
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortClasses;
