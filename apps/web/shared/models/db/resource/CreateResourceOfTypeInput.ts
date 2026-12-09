import { createResourceInputSchema } from "#shared/models/db/resource/CreateResourceInput";
import { resourceTypeSchema } from "@esposter/db-schema";

// A typeless create names the type the factory would otherwise bind, so one procedure serves every type
export const createResourceOfTypeInputSchema = createResourceInputSchema.extend({ type: resourceTypeSchema });
