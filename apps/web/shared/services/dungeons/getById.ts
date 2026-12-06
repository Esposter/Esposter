import { getByField } from "#shared/services/dungeons/getByField";

// A tiled id keys every item, so its lookup is getByField over the id
export const getById = <TItem extends { id: string }>(items: TItem[], id: TItem["id"], readerName: string) =>
  getByField(items, "id", id, readerName);
