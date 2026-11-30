import type { Filter } from "#src/models/message/filter/Filter";
import type { PageCursor } from "#src/models/pagination/PageCursor";

export interface RoomSearchInput {
  cursor: PageCursor;
  filters: Filter[];
  // Only a search's first page asks for the count, so the matches are counted once per search
  isCounted: boolean;
  limit: number;
  query: string;
}
