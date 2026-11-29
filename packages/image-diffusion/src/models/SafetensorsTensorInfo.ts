import { SafetensorsDtype } from "#src/models/SafetensorsDtype";
import { z } from "zod";

// A tensor's entry in a safetensors header: its dtype, its shape and the byte range its values occupy
export interface SafetensorsTensorInfo {
  data_offsets: [number, number];
  dtype: SafetensorsDtype;
  shape: number[];
}

export const safetensorsTensorInfoSchema: z.ZodType<SafetensorsTensorInfo> = z.object({
  data_offsets: z.tuple([z.int().nonnegative(), z.int().nonnegative()]),
  dtype: z.enum([SafetensorsDtype.Bfloat16, SafetensorsDtype.Float16, SafetensorsDtype.Float32]),
  shape: z.array(z.int().nonnegative()),
});
