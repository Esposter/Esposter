import { debugChannelSchema } from "#src/models/debug/DebugChannel";

// The declared channels among some names: a name the set does not declare is dropped and the names around it still
// Count
export const parseDebugChannels = (names: readonly string[]) =>
  names.flatMap((name) => {
    const result = debugChannelSchema.safeParse(name);
    return result.success ? [result.data] : [];
  });
