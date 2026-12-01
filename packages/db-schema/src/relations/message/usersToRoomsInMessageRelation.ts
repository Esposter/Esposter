import { schema } from "#src/generated/schema";
import { PublicUserColumns } from "#src/services/user/PublicUserColumns";
import { defineRelationsPart } from "drizzle-orm";

export const usersToRoomsInMessageRelation = defineRelationsPart(schema, (r) => ({
  usersToRoomsInMessage: {
    category: r.one.roomCategoriesInMessage({
      from: r.usersToRoomsInMessage.categoryId,
      optional: true,
      to: r.roomCategoriesInMessage.id,
    }),
    room: r.one.roomsInMessage({ from: r.usersToRoomsInMessage.roomId, optional: false, to: r.roomsInMessage.id }),
    user: r.one.usersInAuth({ from: r.usersToRoomsInMessage.userId, optional: false, to: r.usersInAuth.id }),
  },
}));
// @TODO: https://github.com/drizzle-team/drizzle-orm/issues/695
// The relation names a query's `with` takes, keyed as drizzle keys them
// oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: drizzle keys a `with` by its relation names
export const UserToRoomInMessageRelations = { room: true, user: { columns: PublicUserColumns } } as const;
