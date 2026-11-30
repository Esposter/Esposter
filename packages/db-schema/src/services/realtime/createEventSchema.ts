import type { RealtimeEventType } from "#src/models/realtime/RealtimeEventType";

import { z } from "zod";

// A frame a socket carries: its type, and the payload that type carries under `data`
export const createEventSchema = <TType extends RealtimeEventType, TData extends z.ZodType>(
  type: TType,
  data: TData,
): z.ZodObject<{ data: TData; type: z.ZodLiteral<TType> }> => z.object({ data, type: z.literal(type) });
