import type { ESTree, Rule } from "@oxlint/plugins";

import { checkIsDemandedInitializer } from "#src/services/oxlint/annotations/checkIsDemandedInitializer";
import { checkIsExportedFunction } from "#src/services/oxlint/annotations/checkIsExportedFunction";
import { checkIsInferrableInitializer } from "#src/services/oxlint/annotations/checkIsInferrableInitializer";
import { MESSAGE, SIGN_OPERATORS } from "#src/services/oxlint/annotations/constants";
import { getKeywordTypeName } from "#src/services/oxlint/annotations/getKeywordTypeName";
import { defineRule } from "@oxlint/plugins";

const FUNCTION_TYPES: ReadonlySet<string> = new Set([
  "ArrowFunctionExpression",
  "FunctionDeclaration",
  "FunctionExpression",
]);
// The keywords a literal's own type is narrower than: `number` for `1`, `string` for `"a"`, and so on
const WIDENING_KEYWORD_TYPES: ReadonlySet<string> = new Set([
  "TSBigIntKeyword",
  "TSBooleanKeyword",
  "TSNumberKeyword",
  "TSStringKeyword",
]);
// A literal a `const` takes as its own type, so a widening annotation over it is not redundant: removing it narrows
// The declaration from `number` to `1`
const checkIsLiteralTyped = (initializer: ESTree.Expression): boolean => {
  if (initializer.type === "TemplateLiteral") return initializer.expressions.length === 0;
  if (initializer.type === "UnaryExpression")
    return SIGN_OPERATORS.has(initializer.operator) && initializer.argument.type === "Literal";
  return initializer.type === "Literal" && !("regex" in initializer);
};

export const noInferrableTypes: Rule = defineRule({
  create(context) {
    const reportIfRedundant = (
      annotation: ESTree.TSTypeAnnotation,
      initializer: ESTree.Expression,
      checkIsExempt: (initializer: ESTree.Expression) => boolean,
      allowLiteralType = false,
    ): void => {
      const typeName = getKeywordTypeName(annotation.typeAnnotation, allowLiteralType);
      if (typeName === undefined || !checkIsInferrableInitializer(typeName, initializer) || checkIsExempt(initializer))
        return;
      context.report({
        fix: (fixer) => fixer.removeRange([annotation.start, annotation.end]),
        message: MESSAGE,
        node: annotation,
      });
    };
    return {
      // A default of a function's parameter, in the function's own parameter list and not a destructuring default
      AssignmentPattern(node) {
        const { left, parent, right } = node;
        if (left.type !== "Identifier" || !left.typeAnnotation || !FUNCTION_TYPES.has(parent.type)) return;
        reportIfRedundant(
          left.typeAnnotation,
          right,
          (initializer) => checkIsExportedFunction(parent) && checkIsDemandedInitializer(initializer, false),
        );
      },
      // A readonly property keeps its literal type only through its annotation, which is why the rule leaves it
      // Alone. A property of a class is a public surface wherever the class is exported from, and syntax cannot
      // Follow that
      PropertyDefinition(node) {
        const { accessibility, key, optional, readonly, typeAnnotation, value } = node;
        if (!typeAnnotation || !value || readonly || optional) return;
        const isHidden = key.type === "PrivateIdentifier" || accessibility === "private";
        reportIfRedundant(
          typeAnnotation,
          value,
          (initializer) => !isHidden && checkIsDemandedInitializer(initializer, false),
        );
      },
      VariableDeclarator(node) {
        const { id, init, parent } = node;
        if (id.type !== "Identifier" || !id.typeAnnotation || !init || parent.type !== "VariableDeclaration") return;
        const isExported = parent.parent?.type === "ExportNamedDeclaration";
        const isConstant = parent.kind === "const";
        const isWidening = WIDENING_KEYWORD_TYPES.has(id.typeAnnotation.typeAnnotation.type);
        reportIfRedundant(
          id.typeAnnotation,
          init,
          (initializer) =>
            (isExported && checkIsDemandedInitializer(initializer, isConstant)) ||
            (isConstant && isWidening && checkIsLiteralTyped(initializer)),
          isConstant,
        );
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});
