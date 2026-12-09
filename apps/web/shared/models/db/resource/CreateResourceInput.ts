import { selectResourceInResourceSchema } from "@esposter/db-schema";

export const createResourceInputSchema = selectResourceInResourceSchema.pick({ name: true });
