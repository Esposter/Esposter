import type { OrderedValueSet } from "@esposter/shared";

import { z } from "zod";

// The breakpoints a node's style is set at: base is desktop, and tablet and mobile override it at narrower widths. From
// The widest to the narrowest, the order their rules are written in, so a narrower override comes after a wider one
export const StyleBreakpoint = { Base: "Base", Tablet: "Tablet", Mobile: "Mobile" } as const satisfies OrderedValueSet;
export type StyleBreakpoint = (typeof StyleBreakpoint)[keyof typeof StyleBreakpoint];
export const StyleBreakpoints = Object.values(StyleBreakpoint);

export const styleBreakpointSchema = z.enum(StyleBreakpoint) satisfies z.ZodType<StyleBreakpoint>;
