const NON_BREAKING_SPACE = String.fromCodePoint(0xa0);

// Each character the entity table names becomes its entity, and each no-break space becomes `&nbsp;`
export const escapeCharacters = (value: string, entities: Record<string, string>): string =>
  value
    .replaceAll(
      new RegExp(`[${Object.keys(entities).join("")}]`, "gu"),
      (character) => entities[character] ?? character,
    )
    .replaceAll(NON_BREAKING_SPACE, "&nbsp;");
