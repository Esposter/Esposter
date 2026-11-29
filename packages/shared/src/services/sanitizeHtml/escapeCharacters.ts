const NON_BREAKING_SPACE = String.fromCodePoint(0xa0);

// Built once per entity table, so the pattern is compiled when the table's escaper is made rather than on each call.
// Each character the entity table names becomes its entity, and each no-break space becomes `&nbsp;`
export const escapeCharacters = (entities: Record<string, string>): ((value: string) => string) => {
  const pattern = new RegExp(`[${Object.keys(entities).join("")}]`, "gu");
  return (value) =>
    value.replaceAll(pattern, (character) => entities[character] ?? character).replaceAll(NON_BREAKING_SPACE, "&nbsp;");
};
