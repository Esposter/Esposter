export const SnapshotVerdict = { Clean: "clean", Findings: "findings" } as const;
export type SnapshotVerdict = (typeof SnapshotVerdict)[keyof typeof SnapshotVerdict];
