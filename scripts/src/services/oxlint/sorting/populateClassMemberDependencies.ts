import type { SortingClassMember } from "#src/models/oxlint/sorting/SortingClassMember";
import type { ESTree } from "@oxlint/plugins";

import { collectNodes } from "#src/services/oxlint/errorHandling/collectNodes";
import { checkIsNestedClassThis } from "#src/services/oxlint/sorting/checkIsNestedClassThis";
import { findReadProviders } from "#src/services/oxlint/sorting/populateClassMemberDependencies/findReadProviders";

// Each member's dependencies are the members it reads through the class's own name or through `this`.
// A name reads the static members, and `this` reads the members of its own staticness. A method reads nothing.
export const populateClassMemberDependencies = (
  classBody: ESTree.ClassBody,
  members: SortingClassMember[],
): SortingClassMember[] => {
  const { parent } = classBody;
  const className =
    parent.type === "ClassDeclaration" || parent.type === "ClassExpression" ? parent.id?.name : undefined;
  const staticMembers = members.filter((member) => member.isStatic);
  const instanceMembers = members.filter((member) => !member.isStatic);
  return members.map((member) => {
    if (["MethodDefinition", "TSIndexSignature"].includes(member.node.type)) return { ...member, dependencies: [] };
    const nodes = collectNodes(member.node);
    const classNameProviders = nodes.flatMap((node) =>
      className !== undefined && node.type === "Identifier" && node.name === className
        ? findReadProviders(member, node, staticMembers)
        : [],
    );
    const thisCandidates = member.isStatic ? staticMembers : instanceMembers;
    const thisProviders = nodes.flatMap((node) =>
      node.type === "ThisExpression" && !checkIsNestedClassThis(node, member)
        ? findReadProviders(member, node, thisCandidates)
        : [],
    );
    return {
      ...member,
      dependencies: [...classNameProviders, ...thisProviders].flatMap((provider) => provider.dependencyNames),
    };
  });
};
