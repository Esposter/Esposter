import type { KitHealthChangedEvent } from "#src/models/kit/KitHealthChangedEvent";
import type { PartyHealthChange } from "#src/models/party/PartyHealthChange";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { describe } from "vitest";

// A change to the Traveler's HP as the party records it, no change in HP until the overrides give one
export const createHealthChanged = (overrides: Partial<PartyHealthChange>): KitHealthChangedEvent => ({
  bondOfLifeShare: 0,
  characterId: TRAVELER_CHARACTER_ID,
  healthShare: 0,
  healthShareBefore: 0.5,
  isFallRefused: false,
  kind: KitEventKind.HealthChanged,
  overflowHealthShare: 0,
  ...overrides,
});

describe.todo("createHealthChanged");
