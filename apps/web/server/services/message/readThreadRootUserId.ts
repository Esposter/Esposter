import type { useRoomObject } from "#server/composables/realtime/useRoomObject";

// The root's author, which a reply's thread follow owes the root's author a follow for. A message that is not a reply
// Has no root to read
export const readThreadRootUserId = async (roomObject: ReturnType<typeof useRoomObject>, replyToId: null | number) => {
  if (replyToId === null) return undefined;

  const [threadRoot] = await roomObject.readMessagesByIds([replyToId]);
  return threadRoot?.userId ?? undefined;
};
