import type { OrderedValueSet } from "@esposter/shared";

// The presets in the order the dropdown lists them, chronological with Custom last
export const ResourceUpdatedFilter = {
  Last24Hours: "Last 24 hours",
  Last7Days: "Last 7 days",
  Last30Days: "Last 30 days",
  Custom: "Custom",
} as const satisfies OrderedValueSet;
export type ResourceUpdatedFilter = (typeof ResourceUpdatedFilter)[keyof typeof ResourceUpdatedFilter];
export const ResourceUpdatedFilters: ReadonlySet<ResourceUpdatedFilter> = new Set(Object.values(ResourceUpdatedFilter));
