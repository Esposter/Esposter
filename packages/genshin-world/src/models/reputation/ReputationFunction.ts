import { z } from "zod";

// A function a Reputation level opens, by its function id, with the text id of the name the game gives it
export interface ReputationFunction {
  functionId: number;
  nameTextId: string;
}

export const reputationFunctionSchema = z.object({
  functionId: z.int().positive(),
  nameTextId: z.string().regex(/^\d+$/u),
}) satisfies z.ZodType<ReputationFunction>;
