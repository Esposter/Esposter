import type { BaseLandmark } from "#src/models/world/BaseLandmark";
import type { Landmark } from "#src/models/world/Landmark";
import type { LandmarkArrival } from "#src/models/world/LandmarkArrival";

import { DomainKind } from "#src/models/domains/DomainKind";
import { baseLandmarkSchema } from "#src/models/world/BaseLandmark";
import { landmarkArrivalSchema } from "#src/models/world/LandmarkArrival";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { GameTextKey } from "genshin-text";
import { z } from "zod";

// A domain's entrance, the place the player opens the domain's screen from and jumps to once unlocked. Its domain is
// The kind its game entry names, and its entry is the game's dungeon entry row it is read from. Its arrival is its
// Scene point's transport place, beside the entrance, where a jump lands. Its name is the title its transport point
// Gives it, the one its map pin and its jump list show. An entrance the game draws as an effect alone, such as the way
// Into Dvalin's lair, has no model
export interface DomainEntranceLandmark extends BaseLandmark {
  arrival: LandmarkArrival;
  domainKind: DomainKind;
  entryId: number;
  kind: typeof LandmarkKind.DomainEntrance;
  modelId?: LandmarkModelId | undefined;
  titleTextKey: GameTextKey;
}

export const domainEntranceLandmarkSchema = baseLandmarkSchema.safeExtend({
  arrival: landmarkArrivalSchema,
  domainKind: z.enum(DomainKind),
  entryId: z.int().positive(),
  kind: z.literal(LandmarkKind.DomainEntrance),
  modelId: z.enum(LandmarkModelId).optional(),
  titleTextKey: z.enum(GameTextKey),
}) satisfies z.ZodType<DomainEntranceLandmark>;

export const checkIsDomainEntranceLandmark = (landmark: Landmark): landmark is DomainEntranceLandmark =>
  landmark.kind === LandmarkKind.DomainEntrance;
