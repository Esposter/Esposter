import type { SortItem } from "#shared/models/pagination/sorting/SortItem";
import type { ResourceListItem } from "#shared/models/resource/ResourceListItem";
import type { ResourceFilterValues } from "#src/models/resource/list/ResourceFilterValues";

import { ResourceListSource } from "#src/models/resource/list/ResourceListSource";
import { SortOrder } from "@esposter/db-schema";
import { describe } from "vitest";

// The most recent edit first, then the name, as the serialized sort string "updatedAt:desc,name:asc" spells it
export const UPDATED_AT_THEN_NAME_SORT_BY: SortItem<keyof ResourceListItem>[] = [
  { key: "updatedAt", order: SortOrder.Desc },
  { key: "name", order: SortOrder.Asc },
];

// Every resource in the list, with no filter set
export const UNFILTERED_RESOURCE_FILTER_VALUES: ResourceFilterValues = {
  searchQuery: "",
  source: ResourceListSource.All,
  status: "",
  tagName: "",
  tagValue: "",
  types: [],
  updatedFilter: "",
};

describe.todo("constants");
