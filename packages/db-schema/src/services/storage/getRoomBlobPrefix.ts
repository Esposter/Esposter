import type { RoomInMessage } from "#src/schema/message/roomsInMessage";

// The prefix every blob a room holds in the public user assets bucket sits under. The room's own teardown sweeps it and
// Its archive reads it back, so it is spelled here and nowhere else
export const getRoomBlobPrefix = (roomId: RoomInMessage["id"]) => `rooms/${roomId}/`;
