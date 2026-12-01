// Whether a directive switches its rules off or back on
export const DirectiveAction = { Disable: "disable", Enable: "enable" } as const;
export type DirectiveAction = (typeof DirectiveAction)[keyof typeof DirectiveAction];
