// Replaces every match of one token regex in a string with the value its key maps to, and leaves a token the map does
// Not name exactly as written. The map is a Map, so a key naming an `Object.prototype` member resolves like any other
export const substituteBlueprintTokens = (value: string, tokenRegex: RegExp, valueMap: Map<string, string>): string =>
  value.replace(tokenRegex, (match, key: string) => valueMap.get(key) ?? match);
