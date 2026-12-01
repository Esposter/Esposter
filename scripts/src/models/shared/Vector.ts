import { z } from "zod";

export type Vector = [number, number, number];
export const vectorSchema = z.tuple([z.number(), z.number(), z.number()]) satisfies z.ZodType<Vector>;
