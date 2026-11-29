import type { Context } from "#server/trpc/context";

export const readRoomOwner = (db: Context["db"], roomId: string) =>
  db.query.roomsInMessage.findFirst({ columns: { userId: true }, where: { id: { eq: roomId } } });
