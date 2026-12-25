import { z } from "zod";

// A place inside an area as people write it in the catalogue, named as the game names it: a town, a lake, a ruin
export interface AuthoredCatalogueSubarea {
  id: string;
  name: string;
}

export const authoredCatalogueSubareaSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
}) satisfies z.ZodType<AuthoredCatalogueSubarea>;
