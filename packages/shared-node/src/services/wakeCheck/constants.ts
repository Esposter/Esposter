// The flags that run a subset of the suites: a changed or related set, a name filter, a project and a shard
export const SUBSET_FLAGS = ["--changed", "--related", "-t", "--testNamePattern", "--project", "--shard"] as const;
