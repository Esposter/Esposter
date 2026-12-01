import type { PersonaCharacter } from "../types";

// What a status script prints for the character, read as the shape the contract in `types` gives it. The hooks module
// Cannot import a schema library, so each value it reads from a subprocess gets one guard over the fields it reads
export const checkIsPersonaCharacter = (value: unknown): value is PersonaCharacter =>
  typeof value === "object" &&
  value !== null &&
  "color" in value &&
  typeof value.color === "string" &&
  "displayName" in value &&
  typeof value.displayName === "string" &&
  "name" in value &&
  typeof value.name === "string";
