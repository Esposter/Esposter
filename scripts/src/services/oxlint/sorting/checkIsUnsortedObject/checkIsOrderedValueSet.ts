import type { ESTree } from "@oxlint/plugins";

// Whether an object is held `as const satisfies OrderedValueSet`, the marker that its declaration order is its meaning
export const checkIsOrderedValueSet = (node: ESTree.ObjectExpression | ESTree.ObjectPattern): boolean => {
  const { parent } = node;
  if (parent?.type !== "TSAsExpression" || parent.parent?.type !== "TSSatisfiesExpression") return false;
  const { typeAnnotation } = parent.parent;
  return (
    parent.typeAnnotation.type === "TSTypeReference" &&
    parent.typeAnnotation.typeName.type === "Identifier" &&
    parent.typeAnnotation.typeName.name === "const" &&
    typeAnnotation.type === "TSTypeReference" &&
    typeAnnotation.typeName.type === "Identifier" &&
    typeAnnotation.typeName.name === "OrderedValueSet"
  );
};
