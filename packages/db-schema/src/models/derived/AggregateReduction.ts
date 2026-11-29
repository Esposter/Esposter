// The reduction an aggregate applies over the contributing rows it moves
export const AggregateReduction = { Count: "Count", Max: "Max", Sum: "Sum" } as const;
export type AggregateReduction = (typeof AggregateReduction)[keyof typeof AggregateReduction];
