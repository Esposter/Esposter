import type { RoomMessage } from "#src/models/realtime/RoomMessage";

// A match with the rank its room gave it when the search had text, which is the key a search with text is paged by
export type RoomSearchHit = { rank: null | number } & RoomMessage;
