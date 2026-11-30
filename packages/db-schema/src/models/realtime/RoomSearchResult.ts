import type { RoomSearchHit } from "#src/models/realtime/RoomSearchHit";

export interface RoomSearchResult {
  // Zero unless the input asked for it
  count: number;
  messages: RoomSearchHit[];
}
