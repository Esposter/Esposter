import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { describe } from "vitest";

// The Traveler using her Elemental Skill, the event a skill's passive reads
export const createSkillUsed = () => ({ characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.SkillUsed });

describe.todo("createSkillUsed");
