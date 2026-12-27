import type { BuildingLandmark } from "#src/models/world/BuildingLandmark";
import type { KresnikTorchLandmark } from "#src/models/world/KresnikTorchLandmark";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { RockLandmark } from "#src/models/world/RockLandmark";
import type { StatueLandmark } from "#src/models/world/StatueLandmark";
import type { StatueOfTheNewMoonLandmark } from "#src/models/world/StatueOfTheNewMoonLandmark";
import type { TreeLandmark } from "#src/models/world/TreeLandmark";
import type { WaypointLandmark } from "#src/models/world/WaypointLandmark";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";

import { buildingLandmarkSchema } from "#src/models/world/BuildingLandmark";
import { offeringLandmarkSchema } from "#src/models/world/OfferingLandmark";
import { rockLandmarkSchema } from "#src/models/world/RockLandmark";
import { statueLandmarkSchema } from "#src/models/world/StatueLandmark";
import { statueOfTheNewMoonLandmarkSchema } from "#src/models/world/StatueOfTheNewMoonLandmark";
import { treeLandmarkSchema } from "#src/models/world/TreeLandmark";
import { waypointLandmarkSchema } from "#src/models/world/WaypointLandmark";
import { domainEntranceLandmarkSchema } from "#src/services/world/DomainEntranceLandmark";
import { z } from "zod";

export type Landmark =
  | BuildingLandmark
  | DomainEntranceLandmark
  | KresnikTorchLandmark
  | OfferingLandmark
  | RockLandmark
  | StatueLandmark
  | StatueOfTheNewMoonLandmark
  | TreeLandmark
  | WaypointLandmark;

export const landmarkSchema = z.discriminatedUnion("kind", [
  buildingLandmarkSchema,
  domainEntranceLandmarkSchema,
  offeringLandmarkSchema,
  rockLandmarkSchema,
  statueLandmarkSchema,
  statueOfTheNewMoonLandmarkSchema,
  treeLandmarkSchema,
  waypointLandmarkSchema,
]) satisfies z.ZodType<Landmark>;
