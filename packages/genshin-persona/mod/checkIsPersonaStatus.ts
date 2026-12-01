import type { PersonaStatus } from "../types";

import { checkIsPersonaCharacter } from "./checkIsPersonaCharacter";

// What the status script prints: the character and whether it is this session's own record
export const checkIsPersonaStatus = (value: unknown): value is PersonaStatus =>
  typeof value === "object" &&
  value !== null &&
  "character" in value &&
  checkIsPersonaCharacter(value.character) &&
  "isRecorded" in value &&
  typeof value.isRecorded === "boolean";
