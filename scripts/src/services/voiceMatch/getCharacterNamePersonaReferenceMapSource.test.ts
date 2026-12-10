import { getCharacterNamePersonaReferenceMapSource } from "#src/services/voiceMatch/getCharacterNamePersonaReferenceMapSource";
import { describe, expect, test } from "vitest";

describe(getCharacterNamePersonaReferenceMapSource, () => {
  test("writes one entry per line, quoting only the names that are not identifiers", () => {
    expect.hasAssertions();

    const source = getCharacterNamePersonaReferenceMapSource(
      new Map([
        ["a", { likeness: 0, stem: "a" }],
        ["a b", { likeness: 0.1, stem: "a b" }],
      ]),
    );

    expect(source).toBe(`import type { PersonaReference } from "#src/models/PersonaReference";

export const CharacterNamePersonaReferenceMap: Record<string, PersonaReference> = {
  a: { likeness: 0, stem: "a" },
  "a b": { likeness: 0.1, stem: "a b" },
};
`);
  });
});
