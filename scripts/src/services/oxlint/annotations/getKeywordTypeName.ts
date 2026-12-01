import type { ESTree } from "@oxlint/plugins";

import { KEYWORD_TYPE_NAME_MAP, REGEXP_TYPE_NAME } from "#src/services/oxlint/annotations/constants";

const LITERAL_TYPE_NAMES: ReadonlySet<string> = new Set(["bigint", "boolean", "number", "string"]);

// The type an annotation names when a literal can make it redundant. A literal type such as `"a"` counts only where the
// Declaration is a `const`, since a `let` or a parameter default keeps `"a"` narrower than the `string` it would infer.
export const getKeywordTypeName = (type: ESTree.TSType, allowLiteralType: boolean): string | undefined => {
  if (type.type === "TSLiteralType") {
    if (!allowLiteralType || type.literal.type !== "Literal") return undefined;
    const typeName = typeof type.literal.value;
    return LITERAL_TYPE_NAMES.has(typeName) ? typeName : undefined;
  }
  if (type.type !== "TSTypeReference") return KEYWORD_TYPE_NAME_MAP.get(type.type);
  return type.typeName.type === "Identifier" && type.typeName.name === REGEXP_TYPE_NAME && !type.typeArguments
    ? REGEXP_TYPE_NAME
    : undefined;
};
