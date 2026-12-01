import { z } from "zod";

export const FilterType = {
  After: "After",
  AuthorType: "AuthorType",
  Before: "Before",
  During: "During",
  From: "From",
  Has: "Has",
  In: "In",
  Mentions: "Mentions",
  Pinned: "Pinned",
} as const;
export type FilterType = (typeof FilterType)[keyof typeof FilterType];
// Discord's filter order, which the search menu lists
export const FilterTypes = [
  FilterType.AuthorType,
  FilterType.From,
  FilterType.In,
  FilterType.Mentions,
  FilterType.Has,
  FilterType.Before,
  FilterType.During,
  FilterType.After,
  FilterType.Pinned,
] as const;

export const filterTypeSchema = z.enum(FilterTypes) satisfies z.ZodType<FilterType>;
