import type { PersonaSpinner } from "../types";

const checkIsStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");
// What the spinner script prints: the character's label in front of every tip, their tips and their verbs
export const checkIsPersonaSpinner = (value: unknown): value is PersonaSpinner =>
  typeof value === "object" &&
  value !== null &&
  "label" in value &&
  typeof value.label === "string" &&
  "tips" in value &&
  checkIsStringArray(value.tips) &&
  "verbs" in value &&
  checkIsStringArray(value.verbs);
