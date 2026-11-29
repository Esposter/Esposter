import { assertIsRoom } from "#server/services/room/assertIsRoom";
import { requireUuid } from "#server/trpc/guards/requireUuid";
import { middleware } from "#server/trpc/index";
import { getRoomIdOf } from "#server/trpc/middleware/getRoomIdOf";
import { DatabaseEntityType } from "@esposter/db-schema";

export const assertIsRoomMiddleware = middleware(async ({ ctx, input, next }) => {
  const roomId = requireUuid(getRoomIdOf(input), DatabaseEntityType.Room);
  await assertIsRoom(ctx.db, roomId);
  return next();
});
