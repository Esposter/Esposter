import { z } from "zod";

// Three coordinates, or a colour's three channels in linear light
export const vector3TupleSchema = z.tuple([z.number(), z.number(), z.number()]);
