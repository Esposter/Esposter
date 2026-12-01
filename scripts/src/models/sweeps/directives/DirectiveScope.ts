// Where a disable directive reaches: the line it sits on or follows, a block closed by an enable, or the whole file
export const DirectiveScope = { Block: "block", File: "file", Line: "line" } as const;
export type DirectiveScope = (typeof DirectiveScope)[keyof typeof DirectiveScope];
