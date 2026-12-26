import { z } from "zod";

// A tip of a loading screen by the text ids of its title and its words, and how often it is chosen beside the others
export interface LoadingTip {
  descriptionTextId: string;
  titleTextId: string;
  weight: number;
}

export const loadingTipSchema = z.object({
  descriptionTextId: z.string(),
  titleTextId: z.string(),
  weight: z.int().positive(),
}) satisfies z.ZodType<LoadingTip>;
