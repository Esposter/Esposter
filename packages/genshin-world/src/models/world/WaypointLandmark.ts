import type { BaseLandmark } from "#src/models/world/BaseLandmark";
import type { LandmarkArrival } from "#src/models/world/LandmarkArrival";
import type { ModelledLandmark } from "#src/models/world/ModelledLandmark";

import { landmarkArrivalSchema } from "#src/models/world/LandmarkArrival";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { modelledLandmarkSchema } from "#src/models/world/ModelledLandmark";
import { z } from "zod";

// A Teleport Waypoint, which exploring jumps to as the game teleports to it, named by the area it stands in
export interface WaypointLandmark extends BaseLandmark, ModelledLandmark {
  arrival: LandmarkArrival;
  kind: typeof LandmarkKind.TeleportWaypoint;
}

export const waypointLandmarkSchema = modelledLandmarkSchema.safeExtend({
  arrival: landmarkArrivalSchema,
  kind: z.literal(LandmarkKind.TeleportWaypoint),
}) satisfies z.ZodType<WaypointLandmark>;
