// The keyword types a literal can make redundant, by the node that spells each, and `RegExp`, which has no keyword
export const KEYWORD_TYPE_NAME_MAP: ReadonlyMap<string, string> = new Map([
  ["TSBigIntKeyword", "bigint"],
  ["TSBooleanKeyword", "boolean"],
  ["TSNullKeyword", "null"],
  ["TSNumberKeyword", "number"],
  ["TSStringKeyword", "string"],
  ["TSSymbolKeyword", "symbol"],
  ["TSUndefinedKeyword", "undefined"],
]);
export const REGEXP_TYPE_NAME = "RegExp";
// The globals whose value is a number without a literal to say so
export const NUMBER_VALUE_NAMES: ReadonlySet<string> = new Set(["Infinity", "NaN"]);
export const SIGN_OPERATORS: ReadonlySet<string> = new Set(["-", "+"]);
export const MESSAGE = "The initializer already gives this type, and no compiler setting here asks for the annotation.";
