import { z } from "zod";

// Every switch debug drawing has, declared here once: the store, the query and each visualiser read this set rather
// Than keep a list of their own
export const DebugChannel = { CollisionLayer: "CollisionLayer", EncounterLayer: "EncounterLayer" } as const;
export type DebugChannel = (typeof DebugChannel)[keyof typeof DebugChannel];

export const debugChannelSchema = z.enum(DebugChannel) satisfies z.ZodType<DebugChannel>;
