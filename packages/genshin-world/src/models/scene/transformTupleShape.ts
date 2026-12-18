import { z } from "zod";

const vector3TupleSchema = z.tuple([z.number(), z.number(), z.number()]);

// A serialized transform uses three coordinates for position and scale, and four quaternion components for rotation.
export const transformTupleShape = {
  position: vector3TupleSchema,
  rotation: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  scale: vector3TupleSchema,
};
