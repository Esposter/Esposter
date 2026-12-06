import type { OrderedValueSet } from "@esposter/shared";

import { z } from "zod";

// Discord's filter order, which the search menu lists
export const FilterType = {
  AuthorType: "AuthorType",
  From: "From",
  In: "In",
  Mentions: "Mentions",
  Has: "Has",
  Before: "Before",
  During: "During",
  After: "After",
  Pinned: "Pinned",
} as const satisfies OrderedValueSet;
export type FilterType = (typeof FilterType)[keyof typeof FilterType];
export const FilterTypes = Object.values(FilterType);

export const filterTypeSchema = z.enum(FilterType) satisfies z.ZodType<FilterType>;
