import { OfferingKind } from "#src/models/offering/OfferingKind";
import { offeringProgressSaveSchema } from "#src/models/offering/OfferingProgressSave";
import { z } from "zod";

// The offerings a player holds progress in, each by its kind's key in the hosted game data. An offering the player has
// Not offered to is absent, and holds no progress
export const offeringsSaveSchema = z.partialRecord(z.enum(OfferingKind), offeringProgressSaveSchema);
