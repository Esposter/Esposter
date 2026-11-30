import type { Context } from "#server/trpc/context";
import type { AnyRouter } from "@trpc/server";

// The caller factory the wake check wraps, as tRPC's own `createCallerFactory` answers it
export type RawCallerFactory = (router: AnyRouter) => (context: Context) => unknown;
