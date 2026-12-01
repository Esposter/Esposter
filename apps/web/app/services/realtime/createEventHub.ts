import type { EventData } from "#src/models/realtime/EventData";
import type { z } from "zod";

import { getOrCreate, jsonDateParse } from "@esposter/shared";

// The handlers a scope's frames reach, keyed by the frame's type. A frame is parsed by its scope's schema before any
// Handler sees it, and a frame that fails the schema is logged and dropped. Handlers are held outside reactive state,
// Since none is read. The context is what the socket that carried the frame was opened for: a room's socket names its
// Room, since a message is named by its room and its integer id, and a frame carries neither
export const createEventHub = <TEvent extends { data: unknown; type: string }, TContext = undefined>(
  schema: z.ZodType<TEvent>,
) => {
  const handlers = new Map<string, Set<(data: never, context: TContext) => void>>();

  const on = <TType extends TEvent["type"]>(
    type: TType,
    handler: (data: EventData<TEvent, TType>, context: TContext) => void,
  ) => {
    const typeHandlers = getOrCreate(handlers, type, () => new Set<(data: never, context: TContext) => void>());
    typeHandlers.add(handler);
    return () => {
      typeHandlers.delete(handler);
    };
  };

  const dispatch = (text: string, context: TContext) => {
    const frame = schema.safeParse(jsonDateParse(text));
    if (frame.success)
      /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: handlers are held by the frame's runtime
         type, so a handler takes the union of the frames' data it is handed, which no one handler's data type
         accepts */
      for (const handler of handlers.get(frame.data.type) ?? []) handler(frame.data.data as never, context);
    else console.error(frame.error);
  };

  return { dispatch, on };
};
